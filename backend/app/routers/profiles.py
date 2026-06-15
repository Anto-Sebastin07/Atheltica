from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.auth.dependencies import get_current_user, get_db
from app.models.skill import Skill
from app.models.sports_profile import SportsProfile
from app.models.user import User

router = APIRouter(prefix="/profiles", tags=["Profiles"])


def serialize_profile(profile: SportsProfile) -> dict:
    return {
        "profile_id": str(profile.profile_id),
        "user_id": str(profile.user_id),
        "sport": profile.sport,
        "position_role": profile.position_role,
        "achievements": profile.achievements,
        "career_history": profile.career_history or [],
        "certifications": profile.certifications or [],
        "sprint_time": profile.sprint_time,
        "matches_played": profile.matches_played,
        "win_rate": profile.win_rate,
        "ranking": profile.ranking,
        "training_hours": profile.training_hours,
        "endorsements": profile.endorsements,
    }


def serialize_skill(skill: Skill) -> dict:
    return {
        "skill_id": str(skill.skill_id),
        "user_id": str(skill.user_id),
        "skill_name": skill.skill_name,
        "endorsed_by": skill.endorsed_by,
    }


@router.get("/me")
def get_my_profile(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = db.query(SportsProfile).filter(SportsProfile.user_id == current_user.user_id).first()
    if not profile:
        profile = SportsProfile(user_id=current_user.user_id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return serialize_profile(profile)


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_profile(data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    existing = db.query(SportsProfile).filter(SportsProfile.user_id == current_user.user_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Profile already exists")

    profile = SportsProfile(user_id=current_user.user_id)
    for field in [
        "sport", "position_role", "achievements", "career_history", "certifications", "sprint_time",
        "matches_played", "win_rate", "ranking", "training_hours", "endorsements",
    ]:
        if field in data:
            setattr(profile, field, data[field])

    db.add(profile)
    db.commit()
    db.refresh(profile)
    return serialize_profile(profile)


@router.put("/me")
def update_my_profile(data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = db.query(SportsProfile).filter(SportsProfile.user_id == current_user.user_id).first()
    if not profile:
        profile = SportsProfile(user_id=current_user.user_id)
        db.add(profile)

    for field in [
        "sport", "position_role", "achievements", "career_history", "certifications", "sprint_time",
        "matches_played", "win_rate", "ranking", "training_hours", "endorsements",
    ]:
        if field in data:
            setattr(profile, field, data[field])

    db.commit()
    db.refresh(profile)
    return serialize_profile(profile)


@router.get("/{user_id}")
def get_user_profile(user_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        user_uuid = UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid user ID")

    profile = db.query(SportsProfile).filter(SportsProfile.user_id == user_uuid).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return serialize_profile(profile)


@router.post("/skills")
def add_skill(data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    skill_name = (data.get("skill_name") or "").strip()
    if not skill_name:
        raise HTTPException(status_code=400, detail="skill_name is required")

    skill = Skill(user_id=current_user.user_id, skill_name=skill_name, endorsed_by=data.get("endorsed_by"))
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return serialize_skill(skill)


@router.get("/skills/me")
def get_my_skills(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    skills = db.query(Skill).filter(Skill.user_id == current_user.user_id).all()
    return [serialize_skill(skill) for skill in skills]
