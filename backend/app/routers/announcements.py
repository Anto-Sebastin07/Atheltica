from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from uuid import UUID

from app.auth.dependencies import get_current_user, get_db
from app.models.announcement import Announcement
from app.models.user import User

router = APIRouter(prefix="/announcements", tags=["Announcements"])


def serialize_announcement(ann: Announcement) -> dict:
    return {
        "announcement_id": str(ann.announcement_id),
        "title": ann.title,
        "description": ann.description,
        "sport": ann.sport,
        "location": ann.location,
        "event_date": ann.event_date.isoformat() if ann.event_date else None,
        "prize": ann.prize,
        "registration_link": ann.registration_link,
        "announcement_type": ann.announcement_type.value if hasattr(ann.announcement_type, "value") else str(ann.announcement_type),
        "created_at": ann.created_at.isoformat() if ann.created_at else None,
        "updated_at": ann.updated_at.isoformat() if ann.updated_at else None,
        "is_active": ann.is_active,
    }


@router.get("/")
def get_announcements(
    sport: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Announcement)
    if sport:
        query = query.filter(Announcement.sport.ilike(f"%{sport}%"))
    anns = query.order_by(Announcement.created_at.desc()).limit(100).all()
    return [serialize_announcement(ann) for ann in anns]


@router.post("/")
def create_announcement(data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    title = (data.get("title") or "").strip()
    sport = (data.get("sport") or "").strip()
    if not title or not sport:
        raise HTTPException(status_code=400, detail="title and sport are required")

    ann = Announcement(
        title=title,
        description=data.get("description"),
        sport=sport,
        location=data.get("location"),
        event_date=data.get("event_date"),
        prize=data.get("prize"),
        registration_link=data.get("registration_link"),
        announcement_type=data.get("announcement_type", "other"),
        is_active=data.get("is_active", "Y"),
    )
    db.add(ann)
    db.commit()
    db.refresh(ann)
    return serialize_announcement(ann)


@router.get("/{announcement_id}")
def get_announcement(announcement_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        announcement_uuid = UUID(announcement_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid announcement ID")

    ann = db.query(Announcement).filter(Announcement.announcement_id == announcement_uuid).first()
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")
    return serialize_announcement(ann)


@router.put("/{announcement_id}")
def update_announcement(announcement_id: str, data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        announcement_uuid = UUID(announcement_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid announcement ID")

    ann = db.query(Announcement).filter(Announcement.announcement_id == announcement_uuid).first()
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    for field in ["title", "description", "sport", "location", "event_date", "prize", "registration_link", "announcement_type", "is_active"]:
        if field in data:
            setattr(ann, field, data[field])

    db.commit()
    db.refresh(ann)
    return serialize_announcement(ann)


@router.delete("/{announcement_id}")
def delete_announcement(announcement_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        announcement_uuid = UUID(announcement_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid announcement ID")

    ann = db.query(Announcement).filter(Announcement.announcement_id == announcement_uuid).first()
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    db.delete(ann)
    db.commit()
    return {"status": "deleted"}
