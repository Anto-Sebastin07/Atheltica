import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, Enum as SAEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database.base import Base
import enum


class UserRole(str, enum.Enum):
    athlete = "athlete"
    coach = "coach"
    recruiter = "recruiter"
    agent = "agent"
    fan = "fan"


class User(Base):
    __tablename__ = "users"

    user_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(SAEnum(UserRole), default=UserRole.athlete, nullable=False)
    location = Column(String(255), nullable=True)
    profile_photo = Column(String(512), nullable=True)
    banner_image = Column(String(512), nullable=True)
    bio = Column(Text, nullable=True)
    club = Column(String(255), nullable=True)
    website = Column(String(512), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    @property
    def hashed_password(self) -> str:
        return self.password_hash

    @hashed_password.setter
    def hashed_password(self, value: str) -> None:
        self.password_hash = value

    # Relationships
    sports_profile = relationship("SportsProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    skills = relationship("Skill", back_populates="user", cascade="all, delete-orphan")
    posts = relationship("Post", back_populates="author", cascade="all, delete-orphan")
    sent_connections = relationship("Connection", foreign_keys="Connection.user_id", back_populates="requester")
    received_connections = relationship("Connection", foreign_keys="Connection.connected_user_id", back_populates="target")
    analytics = relationship("Analytics", foreign_keys="Analytics.user_id", back_populates="profile_owner")
    sent_messages = relationship("Message", foreign_keys="Message.sender_id", back_populates="sender")
    received_messages = relationship("Message", foreign_keys="Message.receiver_id", back_populates="receiver")
    achievements = relationship("Achievement", back_populates="user", cascade="all, delete-orphan")
    performance = relationship("AthletePerformance", back_populates="user", uselist=False, cascade="all, delete-orphan")
