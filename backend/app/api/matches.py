from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.models.match import Match
from app.models.item import LostItem, FoundItem
from app.schemas.match import MatchOut, MatchUpdateStatus
from app.api.deps import get_current_active_user

router = APIRouter(prefix="/matches", tags=["Matches"])


@router.get("/my", response_model=List[MatchOut])
def my_matches(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Return all matches where the current user is the lost-item owner."""
    # Get lost item IDs that belong to the current user
    lost_item_ids = [
        item.id for item in db.query(LostItem).filter(LostItem.user_id == current_user.id).all()
    ]
    if not lost_item_ids:
        return []
    matches = (
        db.query(Match)
        .filter(Match.lost_item_id.in_(lost_item_ids))
        .order_by(Match.similarity_score.desc())
        .all()
    )
    return matches


@router.get("/all", response_model=List[MatchOut])
def all_matches(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Return all matches related to current user (both as owner and finder)."""
    lost_item_ids = [
        item.id for item in db.query(LostItem).filter(LostItem.user_id == current_user.id).all()
    ]
    found_item_ids = [
        item.id for item in db.query(FoundItem).filter(FoundItem.user_id == current_user.id).all()
    ]
    matches = (
        db.query(Match)
        .filter(
            (Match.lost_item_id.in_(lost_item_ids)) | (Match.found_item_id.in_(found_item_ids))
        )
        .order_by(Match.similarity_score.desc())
        .all()
    )
    return matches


@router.get("/{match_id}", response_model=MatchOut)
def get_match(
    match_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get a specific match by ID (user must be the owner of the lost item)."""
    match = db.query(Match).filter(Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found.")
    if match.lost_item.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this match.")
    return match


@router.patch("/{match_id}/status", response_model=MatchOut)
def update_match_status(
    match_id: int,
    body: MatchUpdateStatus,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Update the status of a match (verified / rejected / claimed)."""
    valid_statuses = {"verified", "rejected", "claimed", "pending"}
    if body.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")

    match = db.query(Match).filter(Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found.")
    if match.lost_item.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this match.")

    match.status = body.status

    # Update item statuses accordingly
    if body.status == "claimed":
        match.lost_item.status = "recovered"
        match.found_item.status = "claimed"
    elif body.status == "rejected":
        match.lost_item.status = "active"
        match.found_item.status = "unclaimed"

    db.commit()
    db.refresh(match)
    return match
