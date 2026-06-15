import uuid
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database.base import Base


class Analytics(Base):
    __tablename__ = "analytics"

    analytics_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True)
    viewed_by = Column(UUID(as_uuid=True), nullable=True)  # Null = anonymous view
    view_type = Column(String(50), default="profile_view")  # profile_view, post_view
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)

    profile_owner = relationship("User", foreign_keys=[user_id], back_populates="analytics")
