from pydantic import BaseModel, EmailStr, UUID4, constr
from typing import Optional
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    athlete = "athlete"
    coach = "coach"
    recruiter = "recruiter"
    agent = "agent"
    fan = "fan"


# --- Auth Schemas ---
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: constr(min_length=6, max_length=72)
    role: UserRole = UserRole.athlete
    location: Optional[str] = None


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: constr(min_length=6, max_length=72)
    role: UserRole = UserRole.athlete
    location: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[str] = None


# --- User Schemas ---
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: UserRole
    location: Optional[str] = None
    bio: Optional[str] = None
    club: Optional[str] = None
    website: Optional[str] = None
    profile_photo: Optional[str] = None
    banner_image: Optional[str] = None


class UserCreate(UserRegister):
    pass


class UserUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    club: Optional[str] = None
    website: Optional[str] = None


class UserOut(UserBase):
    user_id: UUID4
    created_at: datetime

    class Config:
        from_attributes = True
