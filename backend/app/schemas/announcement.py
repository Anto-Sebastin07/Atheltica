from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from uuid import UUID


class AnnouncementCreate(BaseModel):
    title: str
    description: Optional[str] = None
    sport: str
    location: Optional[str] = None
    event_date: Optional[datetime] = None
    prize: Optional[float] = None
    registration_link: Optional[str] = None
    announcement_type: Optional[str] = "other"

    model_config = {"from_attributes": True}


class AnnouncementUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    sport: Optional[str] = None
    location: Optional[str] = None
    event_date: Optional[datetime] = None
    prize: Optional[float] = None
    registration_link: Optional[str] = None
    announcement_type: Optional[str] = None
    is_active: Optional[str] = None

    model_config = {"from_attributes": True}


class AnnouncementOut(BaseModel):
    announcement_id: UUID
    title: str
    description: Optional[str]
    sport: str
    location: Optional[str]
    event_date: Optional[datetime]
    prize: Optional[float]
    registration_link: Optional[str]
    announcement_type: str
    created_at: datetime
    updated_at: datetime
    is_active: str

    model_config = {"from_attributes": True}


class PerformanceMetrics(BaseModel):
    stamina_score: float
    strength_score: float
    skill_score: float
    performance_index: float

    model_config = {"from_attributes": True}
