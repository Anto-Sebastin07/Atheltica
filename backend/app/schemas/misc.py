from pydantic import BaseModel, UUID4
from typing import Optional
from datetime import datetime


# --- Job Schemas ---
class JobCreate(BaseModel):
    company_name: str
    role: str
    description: Optional[str] = None
    location: Optional[str] = None
    job_type: Optional[str] = None
    sport: Optional[str] = None
    salary_range: Optional[str] = None


class JobOut(JobCreate):
    job_id: UUID4
    posted_by: Optional[UUID4] = None
    created_at: datetime

    class Config:
        from_attributes = True


# --- Group Schemas ---
class GroupCreate(BaseModel):
    group_name: str
    description: Optional[str] = None
    sport: Optional[str] = None


class GroupOut(GroupCreate):
    group_id: UUID4
    members_count: int
    created_by: UUID4
    created_at: datetime

    class Config:
        from_attributes = True


# --- Message Schemas ---
class MessageCreate(BaseModel):
    receiver_id: UUID4
    content: str


class MessageOut(BaseModel):
    message_id: UUID4
    sender_id: UUID4
    receiver_id: UUID4
    content: str
    timestamp: datetime
    read_status: bool

    class Config:
        from_attributes = True


# --- Analytics Schemas ---
class AnalyticsOut(BaseModel):
    analytics_id: UUID4
    user_id: UUID4
    viewed_by: Optional[UUID4] = None
    view_type: str
    timestamp: datetime

    class Config:
        from_attributes = True


class AnalyticsSummary(BaseModel):
    total_views: int
    views_this_week: int
    views_this_month: int
    unique_viewers: int
