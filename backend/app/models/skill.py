import uuid
from sqlalchemy import Column, String, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base
from app.database.guid import GUID


class Skill(Base):
    __tablename__ = "skills"

    skill_id = Column(GUID(), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(GUID(), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    skill_name = Column(String(255), nullable=False)
    endorsed_by = Column(Text, nullable=True)  # comma-separated user_ids

    user = relationship("User", back_populates="skills")
