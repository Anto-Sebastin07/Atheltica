import uuid
from sqlalchemy import Column, String, Text, ForeignKey, ARRAY
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.database.base import Base


class SportsProfile(Base):
    __tablename__ = "sports_profiles"

    profile_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id", ondelete="CASCADE"), unique=True, nullable=False)
    sport = Column(String(100), nullable=True)
    position_role = Column(String(100), nullable=True)
    achievements = Column(Text, nullable=True)
    career_history = Column(JSONB, nullable=True, default=list)
    certifications = Column(JSONB, nullable=True, default=list)
    sprint_time = Column(String(50), nullable=True)
    matches_played = Column(String(50), nullable=True)
    win_rate = Column(String(50), nullable=True)
    ranking = Column(String(50), nullable=True)
    training_hours = Column(String(50), nullable=True)
    endorsements = Column(String(50), nullable=True)

    user = relationship("User", back_populates="sports_profile")
