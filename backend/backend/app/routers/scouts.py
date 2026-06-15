from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, get_db
from app.models.athlete_performance import AthletePerformance
from app.models.sports_profile import SportsProfile
from app.models.user import User

router = APIRouter(prefix="/scouts", tags=["Scouts"])


@router.get("/")
def list_scout_athletes(
    min_index: float = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(AthletePerformance, User, SportsProfile)
        .join(User, User.user_id == AthletePerformance.user_id)
        .outerjoin(SportsProfile, SportsProfile.user_id == AthletePerformance.user_id)
        .filter(AthletePerformance.performance_index >= min_index)
        .order_by(AthletePerformance.performance_index.desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "user_id": str(user.user_id),
            "name": user.name,
            "sport": profile.sport if profile else None,
            "talent_level": perf.talent_level,
            "performance_index": perf.performance_index,
            "skill_score": perf.skill_score,
            "strength_score": perf.strength_score,
            "stamina_score": perf.stamina_score,
            "recommended_role": perf.recommended_role,
        }
        for perf, user, profile in rows
    ]
