from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.schemas.auth import UserOut


class ItemBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=255)
    category: str = Field(..., min_length=2, max_length=100)
    description: str = Field(..., min_length=5)
    location: str = Field(..., min_length=2, max_length=255)


class LostItemCreate(ItemBase):
    date_lost: Optional[datetime] = None


class LostItemOut(ItemBase):
    id: int
    date_lost: datetime
    image_url: Optional[str] = None
    status: str
    user_id: int
    created_at: datetime
    owner: Optional[UserOut] = None

    class Config:
        from_attributes = True


class FoundItemCreate(ItemBase):
    date_found: Optional[datetime] = None
    collection_point: Optional[str] = None


class FoundItemOut(ItemBase):
    id: int
    date_found: datetime
    collection_point: Optional[str] = None
    image_url: Optional[str] = None
    status: str
    user_id: int
    created_at: datetime
    reporter: Optional[UserOut] = None

    class Config:
        from_attributes = True
