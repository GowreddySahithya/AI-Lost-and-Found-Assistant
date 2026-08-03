from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.session import Base
from app.models.base import TimestampMixin


class LostItem(Base, TimestampMixin):
    """Model representing an item reported lost by a user."""
    __tablename__ = "lost_items"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    category = Column(String(100), nullable=False, index=True)
    description = Column(Text, nullable=False)
    date_lost = Column(DateTime, nullable=False, default=datetime.utcnow)
    location = Column(String(255), nullable=False)
    image_url = Column(String(500), nullable=True)
    
    # Store JSON-encoded vectors/embeddings for AI matching
    text_embedding = Column(Text, nullable=True)
    image_embedding = Column(Text, nullable=True)
    
    status = Column(String(50), default="active", nullable=False, index=True)  # active, matched, recovered, closed
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Relationships
    owner = relationship("User", back_populates="lost_items")
    matches = relationship("Match", back_populates="lost_item", cascade="all, delete-orphan")


class FoundItem(Base, TimestampMixin):
    """Model representing an item reported found by a user or finder."""
    __tablename__ = "found_items"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    category = Column(String(100), nullable=False, index=True)
    description = Column(Text, nullable=False)
    date_found = Column(DateTime, nullable=False, default=datetime.utcnow)
    location = Column(String(255), nullable=False)
    collection_point = Column(String(255), nullable=True)  # Where owner can collect it
    image_url = Column(String(500), nullable=True)
    
    # Store JSON-encoded vectors/embeddings for AI matching
    text_embedding = Column(Text, nullable=True)
    image_embedding = Column(Text, nullable=True)
    
    status = Column(String(50), default="unclaimed", nullable=False, index=True)  # unclaimed, matched, claimed
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Relationships
    reporter = relationship("User", back_populates="found_items")
    matches = relationship("Match", back_populates="found_item", cascade="all, delete-orphan")
