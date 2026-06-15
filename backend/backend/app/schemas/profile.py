from pydantic import BaseModel, UUID4
from typing import Optional, List, Any


class SportsProfileBase(BaseModel):
    sport: Optional[str] = None
    position_role: Optional[str] = None
    achievements: Optional[str] = None
    career_history: Optional[List[Any]] = []
    certifications: Optional[List[Any]] = []
    sprint_time: Optional[str] = None
    matches_played: Optional[str] = None
    win_rate: Optional[str] = None
    ranking: Optional[str] = None
    training_hours: Optional[str] = None
    endorsements: Optional[str] = None


class SportsProfileCreate(SportsProfileBase):
    pass


class SportsProfileUpdate(SportsProfileBase):
    pass


class SportsProfileOut(SportsProfileBase):
    profile_id: UUID4
    user_id: UUID4

    class Config:
        from_attributes = True


# --- Skill Schemas ---
class SkillBase(BaseModel):
    skill_name: str
    endorsed_by: Optional[str] = None


class SkillCreate(SkillBase):
    pass


class SkillOut(SkillBase):
    skill_id: UUID4
    user_id: UUID4

    class Config:
        from_attributes = True
