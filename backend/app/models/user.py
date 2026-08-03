from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.session import Base
from app.models.base import TimestampMixin


class User(Base, TimestampMixin):
    """User Model representing registered users in the application."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    role = Column(String(50), default="user", nullable=False)

    # Relationships
    lost_items = relationship("LostItem", back_populates="owner", cascade="all, delete-orphan")
    found_items = relationship("FoundItem", back_populates="reporter", cascade="all, delete-orphan")
