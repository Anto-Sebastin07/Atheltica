import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, Float, Enum as SAEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database.base import Base
import enum


class AnnouncementType(str, enum.Enum):
    tournament = "tournament"
    championship = "championship"
    event = "event"
    competition = "competition"
    other = "other"


class Announcement(Base):
    __tablename__ = "announcements"

    announcement_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    sport = Column(String(100), nullable=False, index=True)
    location = Column(String(255), nullable=True)
    event_date = Column(DateTime, nullable=True, index=True)
    prize = Column(Float, nullable=True)  # Prize money in primary currency
    registration_link = Column(String(512), nullable=True)
    announcement_type = Column(SAEnum(AnnouncementType), default=AnnouncementType.other, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = Column(String(1), default=True)  # 'Y' or 'N' for active/inactive
