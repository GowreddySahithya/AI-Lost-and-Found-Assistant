"""
Base Model Definition
=====================
Defines common model attributes (such as created_at, updated_at timestamps)
for reuse across future SQLAlchemy models.
"""
from datetime import datetime
from sqlalchemy import DateTime, Column
from app.database.session import Base


class TimestampMixin:
    """Mixin for models requiring created_at and updated_at timestamps."""
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
