"""
Athlete Comparison Service for ATHLETICA Platform

Allows comparing performance metrics between two athletes.
"""

from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.athlete_performance import AthletePerformance
from app.models.user import User


class ComparisonService:
    """Compare athlete performance metrics."""
    
    def compare_athletes(
        self,
        db: Session,
        user1_id: str,
        user2_id: str
    ) -> Dict[str, Any]:
        """
        Compare performance metrics between two athletes.
        
        Args:
            db: Database session
            user1_id: UUID of first athlete
            user2_id: UUID of second athlete
            
        Returns:
            Dict with both athletes' data for comparison
        """
        # Fetch users
        user1 = db.query(User).filter(User.user_id == user1_id).first()
        user2 = db.query(User).filter(User.user_id == user2_id).first()
        
        if not user1 or not user2:
            return {"error": "One or both users not found"}
        
        # Fetch performance records
        perf1 = db.query(AthletePerformance).filter(
            AthletePerformance.user_id == user1_id
        ).first()
        
        perf2 = db.query(AthletePerformance).filter(
            AthletePerformance.user_id == user2_id
        ).first()
        
        # Format response
        return {
            "user1": self._format_athlete(user1, perf1),
            "user2": self._format_athlete(user2, perf2),
        }
    
    def _format_athlete(self, user: User, performance: Optional[AthletePerformance]) -> Dict[str, Any]:
        """Format athlete data for comparison."""
        if not performance:
            # Return default scores if no performance record
            return {
                "user_id": str(user.user_id),
                "name": user.name,
                "stamina_score": 0.0,
                "strength_score": 0.0,
                "skill_score": 0.0,
                "performance_index": 0.0,
                "talent_level": "Beginner",
                "recommended_role": None,
            }
        
        return {
            "user_id": str(user.user_id),
            "name": user.name,
            "stamina_score": performance.stamina_score,
            "strength_score": performance.strength_score,
            "skill_score": performance.skill_score,
            "performance_index": performance.performance_index,
            "talent_level": performance.talent_level,
            "recommended_role": performance.recommended_role,
        }


# Global instance
_comparison_service = ComparisonService()


def compare_athletes(db: Session, user1_id: str, user2_id: str) -> Dict[str, Any]:
    """Wrapper function to compare athletes."""
    return _comparison_service.compare_athletes(db, user1_id, user2_id)
