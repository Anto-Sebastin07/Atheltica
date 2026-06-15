from pydantic import BaseModel, UUID4
from typing import Optional
from datetime import datetime
from enum import Enum


class ConnectionStatus(str, Enum):
    pending = "pending"
    accepted = "accepted"
    rejected = "rejected"


class ConnectionCreate(BaseModel):
    connected_user_id: UUID4


class ConnectionUpdate(BaseModel):
    status: ConnectionStatus


class ConnectionOut(BaseModel):
    connection_id: UUID4
    user_id: UUID4
    connected_user_id: UUID4
    status: ConnectionStatus
    created_at: datetime

    class Config:
        from_attributes = True


# --- Post Schemas ---
class PostCreate(BaseModel):
    content: str
    media_link: Optional[str] = None
    media_type: Optional[str] = None


class PostUpdate(BaseModel):
    content: Optional[str] = None


class PostOut(BaseModel):
    post_id: UUID4
    user_id: UUID4
    content: str
    media_link: Optional[str] = None
    media_type: Optional[str] = None
    likes_count: int
    timestamp: datetime

    class Config:
        from_attributes = True
