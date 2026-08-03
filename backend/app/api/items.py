import os
import json
import shutil
import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.models.item import LostItem, FoundItem
from app.schemas.item import LostItemOut, FoundItemOut
from app.api.deps import get_current_active_user
from app.core.config import settings

router = APIRouter(prefix="/items", tags=["Items"])


# ── helpers ──────────────────────────────────────────────────────────────────

def _save_upload(file: UploadFile, subfolder: str) -> Optional[str]:
    """Save an uploaded file to disk and return its relative URL path."""
    if file is None or not file.filename:
        return None
    ext = os.path.splitext(file.filename)[-1].lower()
    allowed = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"File type '{ext}' is not allowed.")
    dest_dir = os.path.join(settings.UPLOAD_DIR, subfolder)
    os.makedirs(dest_dir, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{ext}"
    dest_path = os.path.join(dest_dir, filename)
    with open(dest_path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    return f"/uploads/{subfolder}/{filename}"


def _generate_embeddings(item_text: str, image_path: Optional[str] = None):
    """Generate text and image embeddings, returning JSON strings."""
    from app.ai.text_embedder import get_text_embedding
    from app.ai.image_embedder import get_image_embedding

    text_emb = get_text_embedding(item_text)
    text_emb_json = json.dumps(text_emb) if text_emb else None

    image_emb_json = None
    if image_path:
        abs_path = os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
            image_path.lstrip("/").replace("/", os.sep)
        )
        img_emb = get_image_embedding(abs_path)
        if img_emb:
            image_emb_json = json.dumps(img_emb)

    return text_emb_json, image_emb_json


# ── Lost Items ────────────────────────────────────────────────────────────────

@router.post("/lost", response_model=LostItemOut, status_code=status.HTTP_201_CREATED)
def create_lost_item(
    title: str = Form(...),
    category: str = Form(...),
    description: str = Form(...),
    location: str = Form(...),
    date_lost: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Report a lost item. Optionally upload an image. Triggers AI matching against found items."""
    image_url = _save_upload(image, "lost") if image and image.filename else None

    parsed_date = datetime.utcnow()
    if date_lost:
        try:
            parsed_date = datetime.fromisoformat(date_lost)
        except ValueError:
            pass

    item_text = f"{title} {category} {description} {location}"
    text_emb_json, image_emb_json = _generate_embeddings(item_text, image_url)

    lost_item = LostItem(
        title=title,
        category=category,
        description=description,
        location=location,
        date_lost=parsed_date,
        image_url=image_url,
        text_embedding=text_emb_json,
        image_embedding=image_emb_json,
        user_id=current_user.id,
    )
    db.add(lost_item)
    db.commit()
    db.refresh(lost_item)

    # Run AI matching in background-friendly way
    try:
        from app.ai.matcher import run_ai_matching_for_lost_item
        from app.services.item_service import notify_matches
        matches = run_ai_matching_for_lost_item(db, lost_item)
        notify_matches(matches, db)
    except Exception as e:
        print(f"[Matching] Error during lost-item matching: {e}")

    db.refresh(lost_item)
    return lost_item


@router.get("/lost", response_model=List[LostItemOut])
def list_lost_items(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """List all active lost items (public, no auth required)."""
    q = db.query(LostItem)
    if category:
        q = q.filter(LostItem.category.ilike(f"%{category}%"))
    return q.order_by(LostItem.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/lost/my", response_model=List[LostItemOut])
def my_lost_items(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """List the currently authenticated user's lost item reports."""
    return (
        db.query(LostItem)
        .filter(LostItem.user_id == current_user.id)
        .order_by(LostItem.created_at.desc())
        .all()
    )


@router.get("/lost/{item_id}", response_model=LostItemOut)
def get_lost_item(item_id: int, db: Session = Depends(get_db)):
    """Get a single lost item by ID."""
    item = db.query(LostItem).filter(LostItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Lost item not found.")
    return item


# ── Found Items ───────────────────────────────────────────────────────────────

@router.post("/found", response_model=FoundItemOut, status_code=status.HTTP_201_CREATED)
def create_found_item(
    title: str = Form(...),
    category: str = Form(...),
    description: str = Form(...),
    location: str = Form(...),
    collection_point: Optional[str] = Form(None),
    date_found: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Report a found item. Optionally upload an image. Triggers AI matching against lost items and sends email notifications."""
    image_url = _save_upload(image, "found") if image and image.filename else None

    parsed_date = datetime.utcnow()
    if date_found:
        try:
            parsed_date = datetime.fromisoformat(date_found)
        except ValueError:
            pass

    item_text = f"{title} {category} {description} {location}"
    text_emb_json, image_emb_json = _generate_embeddings(item_text, image_url)

    found_item = FoundItem(
        title=title,
        category=category,
        description=description,
        location=location,
        collection_point=collection_point,
        date_found=parsed_date,
        image_url=image_url,
        text_embedding=text_emb_json,
        image_embedding=image_emb_json,
        user_id=current_user.id,
    )
    db.add(found_item)
    db.commit()
    db.refresh(found_item)

    # Run AI matching
    try:
        from app.ai.matcher import run_ai_matching_for_found_item
        from app.services.item_service import notify_matches
        matches = run_ai_matching_for_found_item(db, found_item)
        notify_matches(matches, db)
    except Exception as e:
        print(f"[Matching] Error during found-item matching: {e}")

    db.refresh(found_item)
    return found_item


@router.get("/found", response_model=List[FoundItemOut])
def list_found_items(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """List all unclaimed found items (public)."""
    q = db.query(FoundItem)
    if category:
        q = q.filter(FoundItem.category.ilike(f"%{category}%"))
    return q.order_by(FoundItem.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/found/my", response_model=List[FoundItemOut])
def my_found_items(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """List the currently authenticated user's found item reports."""
    return (
        db.query(FoundItem)
        .filter(FoundItem.user_id == current_user.id)
        .order_by(FoundItem.created_at.desc())
        .all()
    )


@router.get("/found/{item_id}", response_model=FoundItemOut)
def get_found_item(item_id: int, db: Session = Depends(get_db)):
    """Get a single found item by ID."""
    item = db.query(FoundItem).filter(FoundItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Found item not found.")
    return item
