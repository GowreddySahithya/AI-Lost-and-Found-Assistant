from sqlalchemy import Column, Integer, Float, String, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.session import Base
from app.models.base import TimestampMixin


class Match(Base, TimestampMixin):
    """
    Model representing an AI-detected match between a LostItem and a FoundItem.
    """
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)
    lost_item_id = Column(Integer, ForeignKey("lost_items.id", ondelete="CASCADE"), nullable=False)
    found_item_id = Column(Integer, ForeignKey("found_items.id", ondelete="CASCADE"), nullable=False)
    
    similarity_score = Column(Float, nullable=False)
    text_score = Column(Float, nullable=True)
    image_score = Column(Float, nullable=True)
    
    status = Column(String(50), default="pending", nullable=False, index=True)  # pending, verified, rejected, claimed
    notification_sent = Column(Boolean, default=False, nullable=False)

    # Relationships
    lost_item = relationship("LostItem", back_populates="matches")
    found_item = relationship("FoundItem", back_populates="matches")
