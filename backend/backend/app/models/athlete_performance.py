import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database.base import Base


class AthletePerformance(Base):
    __tablename__ = "athlete_performance"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    
    # Performance scores (0-100)
    stamina_score = Column(Float, default=0.0, nullable=False)
    strength_score = Column(Float, default=0.0, nullable=False)
    skill_score = Column(Float, default=0.0, nullable=False)
    performance_index = Column(Float, default=0.0, nullable=False)
    
    # Talent classification
    talent_level = Column(String(50), default="Beginner", nullable=False)  # Beginner, Developing, Competitive, Elite
    recommended_role = Column(String(100), nullable=True)  # e.g., "Striker", "Guard", "Sprinter"
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="performance")
