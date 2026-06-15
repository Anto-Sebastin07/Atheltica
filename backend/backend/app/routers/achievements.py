from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.auth.dependencies import get_current_user, get_db
from app.models.achievement import Achievement
from app.models.user import User

router = APIRouter(prefix="/achievements", tags=["Achievements"])


def serialize_achievement(ach: Achievement) -> dict:
    return {
        "achievement_id": str(ach.achievement_id),
        "user_id": str(ach.user_id),
        "title": ach.title,
        "description": ach.description,
        "certificate_url": ach.certificate_url,
        "sport": ach.sport,
        "level": ach.level,
        "created_at": ach.created_at.isoformat() if ach.created_at else None,
        "verified": ach.verified,
    }


@router.get("/")
def get_achievements(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    achievements = (
        db.query(Achievement)
        .filter(Achievement.user_id == current_user.user_id)
        .order_by(Achievement.created_at.desc())
        .all()
    )
    return [serialize_achievement(ach) for ach in achievements]


@router.get("/my")
def get_my_achievements(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_achievements(db, current_user)


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_achievement(data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    title = (data.get("title") or "").strip()
    if not title:
        raise HTTPException(status_code=400, detail="title is required")

    ach = Achievement(
        user_id=current_user.user_id,
        title=title,
        description=data.get("description"),
        certificate_url=data.get("certificate_url"),
        sport=data.get("sport"),
        level=data.get("level"),
    )
    db.add(ach)
    db.commit()
    db.refresh(ach)
    return serialize_achievement(ach)


@router.get("/{achievement_id}")
def get_achievement(achievement_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        achievement_uuid = UUID(achievement_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid achievement ID")

    ach = db.query(Achievement).filter(Achievement.achievement_id == achievement_uuid).first()
    if not ach:
        raise HTTPException(status_code=404, detail="Achievement not found")
    return serialize_achievement(ach)


@router.delete("/{achievement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_achievement(achievement_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        achievement_uuid = UUID(achievement_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid achievement ID")

    ach = (
        db.query(Achievement)
        .filter(Achievement.achievement_id == achievement_uuid, Achievement.user_id == current_user.user_id)
        .first()
    )
    if not ach:
        raise HTTPException(status_code=404, detail="Achievement not found")

    db.delete(ach)
    db.commit()
    return None
