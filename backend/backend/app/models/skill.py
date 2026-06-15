import uuid
from sqlalchemy import Column, String, ForeignKey, ARRAY, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database.base import Base


class Skill(Base):
    __tablename__ = "skills"

    skill_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    skill_name = Column(String(255), nullable=False)
    endorsed_by = Column(Text, nullable=True)  # comma-separated user_ids

    user = relationship("User", back_populates="skills")
