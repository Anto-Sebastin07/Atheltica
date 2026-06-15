from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, get_db
from app.models.job import Job
from app.models.post import Post
from app.models.sports_profile import SportsProfile
from app.models.user import User

router = APIRouter(prefix="/search", tags=["Search"])


def _user(u: User) -> dict:
    return {
        "user_id": str(u.user_id),
        "name": u.name,
        "email": u.email,
        "role": u.role.value if hasattr(u.role, "value") else str(u.role),
        "location": u.location,
        "profile_photo": u.profile_photo,
    }


def _post(p: Post) -> dict:
    return {
        "post_id": str(p.post_id),
        "user_id": str(p.user_id),
        "content": p.content,
        "media_link": p.media_link,
        "media_type": p.media_type,
        "timestamp": p.timestamp.isoformat() if p.timestamp else None,
    }


def _job(j: Job) -> dict:
    return {
        "job_id": str(j.job_id),
        "company_name": j.company_name,
        "role": j.role,
        "description": j.description,
        "location": j.location,
        "job_type": j.job_type,
        "sport": j.sport,
    }


def _profile(sp: SportsProfile) -> dict:
    return {
        "profile_id": str(sp.profile_id),
        "user_id": str(sp.user_id),
        "sport": sp.sport,
        "position_role": sp.position_role,
        "achievements": sp.achievements,
    }


@router.get("/")
def search(
    q: str = Query(..., min_length=1),
    page: int = Query(1, ge=1),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    per_page = 10
    offset = (page - 1) * per_page

    users_q = db.query(User).filter(or_(User.name.ilike(f"%{q}%"), User.email.ilike(f"%{q}%")))
    posts_q = db.query(Post).filter(Post.content.ilike(f"%{q}%"))
    jobs_q = db.query(Job).filter(or_(Job.role.ilike(f"%{q}%"), Job.description.ilike(f"%{q}%"), Job.company_name.ilike(f"%{q}%")))
    sports_q = db.query(SportsProfile).filter(or_(SportsProfile.sport.ilike(f"%{q}%"), SportsProfile.position_role.ilike(f"%{q}%"), SportsProfile.achievements.ilike(f"%{q}%")))

    users = users_q.offset(offset).limit(per_page).all()
    posts = posts_q.offset(offset).limit(per_page).all()
    jobs = jobs_q.offset(offset).limit(per_page).all()
    sports_profiles = sports_q.offset(offset).limit(per_page).all()

    has_more = any(
        [
            users_q.count() > offset + per_page,
            posts_q.count() > offset + per_page,
            jobs_q.count() > offset + per_page,
            sports_q.count() > offset + per_page,
        ]
    )

    return {
        "users": [_user(x) for x in users],
        "posts": [_post(x) for x in posts],
        "jobs": [_job(x) for x in jobs],
        "sports_profiles": [_profile(x) for x in sports_profiles],
        "has_more": has_more,
        "page": page,
    }
