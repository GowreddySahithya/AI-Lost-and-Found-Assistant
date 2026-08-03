import json
import numpy as np
from typing import List, Tuple, Dict, Any, Optional
from sqlalchemy.orm import Session

from app.models.item import LostItem, FoundItem
from app.models.match import Match
from app.ai.text_embedder import calculate_cosine_similarity, get_text_embedding
from app.ai.image_embedder import get_image_embedding
from app.core.config import settings

_faiss_index = None


def calculate_item_similarity(
    lost_item: LostItem,
    found_item: FoundItem
) -> Tuple[float, float, float]:
    """
    Computes text, image, and overall weighted similarity between a LostItem and a FoundItem.
    Returns: (overall_score, text_score, image_score)
    """
    # 1. Text Similarity Score
    text_score = 0.0
    try:
        lost_text_vec = json.loads(lost_item.text_embedding) if lost_item.text_embedding else []
        found_text_vec = json.loads(found_item.text_embedding) if found_item.text_embedding else []
        
        if lost_text_vec and found_text_vec:
            text_score = calculate_cosine_similarity(lost_text_vec, found_text_vec)
        else:
            # Re-generate text embedding if missing
            lost_text_str = f"{lost_item.title} {lost_item.category} {lost_item.description} {lost_item.location}"
            found_text_str = f"{found_item.title} {found_item.category} {found_item.description} {found_item.location}"
            v1 = get_text_embedding(lost_text_str)
            v2 = get_text_embedding(found_text_str)
            text_score = calculate_cosine_similarity(v1, v2)
    except Exception as e:
        print(f"Error computing text similarity: {e}")
        text_score = 0.0

    # Category Exact / Partial Match Weighting
    category_match = lost_item.category.strip().lower() == found_item.category.strip().lower()
    if category_match:
        text_score = min(1.0, text_score + 0.15)
    else:
        text_score = text_score * 0.7

    # 2. Image Similarity Score
    image_score = 0.0
    has_images = False
    try:
        lost_img_vec = json.loads(lost_item.image_embedding) if lost_item.image_embedding else None
        found_img_vec = json.loads(found_item.image_embedding) if found_item.image_embedding else None
        
        if lost_img_vec and found_img_vec:
            has_images = True
            image_score = calculate_cosine_similarity(lost_img_vec, found_img_vec)
    except Exception as e:
        print(f"Error computing image similarity: {e}")
        image_score = 0.0

    # 3. Overall Weighted Score
    if has_images and image_score > 0:
        overall_score = (0.55 * text_score) + (0.45 * image_score)
    else:
        overall_score = text_score

    return round(float(overall_score), 4), round(float(text_score), 4), round(float(image_score), 4)


def run_ai_matching_for_found_item(db: Session, found_item: FoundItem) -> List[Match]:
    """
    Runs FAISS / vector similarity match search for a newly posted FoundItem against active LostItems.
    Creates Match database entries for matches exceeding MATCH_SIMILARITY_THRESHOLD.
    """
    created_matches = []
    
    # Query all active lost items
    active_lost_items = db.query(LostItem).filter(LostItem.status.in_(["active", "matched"])).all()
    
    for lost_item in active_lost_items:
        overall_score, text_score, image_score = calculate_item_similarity(lost_item, found_item)
        
        if overall_score >= settings.MATCH_SIMILARITY_THRESHOLD:
            # Check if match record already exists
            existing_match = db.query(Match).filter(
                Match.lost_item_id == lost_item.id,
                Match.found_item_id == found_item.id
            ).first()
            
            if not existing_match:
                new_match = Match(
                    lost_item_id=lost_item.id,
                    found_item_id=found_item.id,
                    similarity_score=overall_score,
                    text_score=text_score,
                    image_score=image_score,
                    status="pending",
                    notification_sent=False
                )
                db.add(new_match)
                db.flush()
                
                # Update statuses
                lost_item.status = "matched"
                found_item.status = "matched"
                
                created_matches.append(new_match)
            else:
                existing_match.similarity_score = overall_score
                existing_match.text_score = text_score
                existing_match.image_score = image_score
                created_matches.append(existing_match)

    db.commit()
    return created_matches


def run_ai_matching_for_lost_item(db: Session, lost_item: LostItem) -> List[Match]:
    """
    Runs vector similarity match search for a newly posted LostItem against unclaimed FoundItems.
    """
    created_matches = []
    unclaimed_found_items = db.query(FoundItem).filter(FoundItem.status.in_(["unclaimed", "matched"])).all()
    
    for found_item in unclaimed_found_items:
        overall_score, text_score, image_score = calculate_item_similarity(lost_item, found_item)
        
        if overall_score >= settings.MATCH_SIMILARITY_THRESHOLD:
            existing_match = db.query(Match).filter(
                Match.lost_item_id == lost_item.id,
                Match.found_item_id == found_item.id
            ).first()
            
            if not existing_match:
                new_match = Match(
                    lost_item_id=lost_item.id,
                    found_item_id=found_item.id,
                    similarity_score=overall_score,
                    text_score=text_score,
                    image_score=image_score,
                    status="pending",
                    notification_sent=False
                )
                db.add(new_match)
                db.flush()
                
                lost_item.status = "matched"
                found_item.status = "matched"
                created_matches.append(new_match)
            else:
                existing_match.similarity_score = overall_score
                existing_match.text_score = text_score
                existing_match.image_score = image_score
                created_matches.append(existing_match)

    db.commit()
    return created_matches
