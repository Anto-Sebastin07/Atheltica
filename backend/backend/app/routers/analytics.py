from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, get_db
from app.models.analytics import Analytics
from app.models.athlete_performance import AthletePerformance
from app.models.user import User

router = APIRouter(prefix="/analytics", tags=["Analytics"])


def _performance_payload(user_id: UUID, db: Session):
    perf = db.query(AthletePerformance).filter(AthletePerformance.user_id == user_id).first()
    if not perf:
        return {
            "user_id": str(user_id),
            "stamina_score": 0,
            "strength_score": 0,
            "skill_score": 0,
            "performance_index": 0,
            "talent_level": "Beginner",
            "recommended_role": None,
        }
    return {
        "user_id": str(perf.user_id),
        "stamina_score": perf.stamina_score,
        "strength_score": perf.strength_score,
        "skill_score": perf.skill_score,
        "performance_index": perf.performance_index,
        "talent_level": perf.talent_level,
        "recommended_role": perf.recommended_role,
    }


@router.get("/")
def get_analytics(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return _performance_payload(current_user.user_id, db)


@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_my_summary(db, current_user)


@router.get("/me")
def get_my_analytics(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return _performance_payload(current_user.user_id, db)


@router.get("/me/views")
def get_my_views(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rows = (
        db.query(Analytics)
        .filter(Analytics.user_id == current_user.user_id)
        .order_by(Analytics.timestamp.desc())
        .all()
    )
    return [
        {
            "analytics_id": str(row.analytics_id),
            "user_id": str(row.user_id),
            "viewed_by": str(row.viewed_by) if row.viewed_by else None,
            "view_type": row.view_type,
            "timestamp": row.timestamp.isoformat() if row.timestamp else None,
        }
        for row in rows
    ]


@router.get("/me/summary")
def get_my_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rows = db.query(Analytics).filter(Analytics.user_id == current_user.user_id).all()
    profile_views = sum(1 for row in rows if row.view_type == "profile_view")
    post_views = sum(1 for row in rows if row.view_type == "post_view")
    return {
        "user_id": str(current_user.user_id),
        "total_views": len(rows),
        "profile_views": profile_views,
        "post_views": post_views,
    }


@router.post("/view/{user_id}")
def record_view(user_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        user_uuid = UUID(user_id)
    except ValueError:
        return {"status": "ignored"}

    row = Analytics(user_id=user_uuid, viewed_by=current_user.user_id, view_type="profile_view")
    db.add(row)
    db.commit()
    return {"status": "recorded"}


@router.get("/performance")
def get_performance_metrics(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return _performance_payload(current_user.user_id, db)


@router.get("/compare/{user1_id}/{user2_id}")
def compare_athletes(user1_id: str, user2_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    def perf_payload(uid: str):
        try:
            uid_uuid = UUID(uid)
        except ValueError:
            return None
        user = db.query(User).filter(User.user_id == uid_uuid).first()
        perf = db.query(AthletePerformance).filter(AthletePerformance.user_id == uid_uuid).first()
        return {
            "user": {
                "user_id": str(user.user_id),
                "name": user.name,
                "role": user.role.value if hasattr(user.role, "value") else str(user.role),
            }
            if user
            else None,
            "performance": {
                "stamina_score": perf.stamina_score,
                "strength_score": perf.strength_score,
                "skill_score": perf.skill_score,
                "performance_index": perf.performance_index,
                "talent_level": perf.talent_level,
                "recommended_role": perf.recommended_role,
            }
            if perf
            else None,
        }

    return {"user1": perf_payload(user1_id), "user2": perf_payload(user2_id)}


@router.get("/talent-alerts")
def talent_alerts(min_performance: float = 70, limit: int = 50, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rows = (
        db.query(AthletePerformance)
        .filter(AthletePerformance.performance_index >= min_performance)
        .order_by(AthletePerformance.performance_index.desc())
        .limit(limit)
        .all()
    )
    alerts = []
    for perf in rows:
        user = db.query(User).filter(User.user_id == perf.user_id).first()
        if not user:
            continue
        alerts.append(
            {
                "user_id": str(user.user_id),
                "name": user.name,
                "role": user.role.value if hasattr(user.role, "value") else str(user.role),
                "performance_index": perf.performance_index,
                "talent_level": perf.talent_level,
                "recommended_role": perf.recommended_role,
            }
        )
    return alerts


@router.get("/{user_id}")
def get_analytics_for_user(user_id: UUID, db: Session = Depends(get_db)):
    perf = (
        db.query(AthletePerformance)
        .filter(AthletePerformance.user_id == user_id)
        .first()
    )

    if not perf:
        return {
            "stamina_score": 0,
            "strength_score": 0,
            "skill_score": 0,
            "performance_index": 0,
            "talent_level": "Beginner",
        }

    return {
        "stamina_score": perf.stamina_score or 0,
        "strength_score": perf.strength_score or 0,
        "skill_score": perf.skill_score or 0,
        "performance_index": perf.performance_index or 0,
        "talent_level": perf.talent_level or "Beginner",
    }
