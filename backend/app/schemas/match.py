from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.schemas.item import LostItemOut, FoundItemOut


class MatchOut(BaseModel):
    id: int
    lost_item_id: int
    found_item_id: int
    similarity_score: float
    text_score: Optional[float] = None
    image_score: Optional[float] = None
    status: str
    notification_sent: bool
    created_at: datetime
    
    lost_item: Optional[LostItemOut] = None
    found_item: Optional[FoundItemOut] = None

    class Config:
        from_attributes = True


class MatchUpdateStatus(BaseModel):
    status: str  # verified, rejected, claimed
