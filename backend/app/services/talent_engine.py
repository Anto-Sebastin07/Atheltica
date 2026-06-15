"""
Talent Detection Engine for ATHLETICA Platform

Classifies athletes into talent levels based on performance index
and recommends roles based on sport and performance metrics.
"""

from typing import Dict, Any


class TalentDetector:
    """Detect talent level and recommend roles based on athlete metrics."""
    
    # Talent levels
    TALENT_LEVELS = {
        "Elite": 80,
        "Competitive": 65,
        "Developing": 50,
        "Beginner": 0,
    }
    
    # Sport-to-role recommendations
    SPORT_ROLES = {
        "football": {
            "skill": ["Striker", "Midfielder", "Defensive Midfielder"],
            "strength": ["Defender", "Goalkeeper"],
            "balanced": ["Midfielder", "Forward"],
        },
        "basketball": {
            "stamina": ["Point Guard", "Shooting Guard"],
            "strength": ["Center", "Power Forward"],
            "skill": ["Shooting Guard", "Small Forward"],
        },
        "swimming": {
            "stamina": ["Distance Swimmer", "Endurance Swimmer"],
            "strength": ["Sprint Swimmer"],
        },
        "athletics": {
            "stamina": ["Marathon Runner", "Distance Runner", "Sprinter"],
            "strength": ["Thrower", "Jumper"],
        },
        "tennis": {
            "stamina": ["Baseline Player"],
            "strength": ["Serve-Volley Player"],
            "skill": ["All-Court Player"],
        },
        "cricket": {
            "strength": ["Batsman", "Fast Bowler"],
            "skill": ["Spinner", "All-rounder"],
            "stamina": ["Fielder"],
        },
        "hockey": {
            "strength": ["Forward", "Defender"],
            "stamina": ["Midfielder"],
        },
        "rugby": {
            "strength": ["Forward", "Prop"],
            "skill": ["Scrum-half", "Fly-half"],
        },
        "boxing": {
            "strength": ["Heavyweight", "Middleweight"],
            "skill": ["Boxer"],
        },
        "cycling": {
            "stamina": ["Endurance Cyclist", "Distance Rider"],
            "strength": ["Sprint Cyclist"],
        },
    }
    
    def detect_talent(self, performance_index: float) -> Dict[str, Any]:
        """
        Determine talent level from performance index.
        
        Args:
            performance_index: Overall performance score (0-100)
            
        Returns:
            Dict with talent_level
        """
        level = "Beginner"
        
        if performance_index >= self.TALENT_LEVELS["Elite"]:
            level = "Elite"
        elif performance_index >= self.TALENT_LEVELS["Competitive"]:
            level = "Competitive"
        elif performance_index >= self.TALENT_LEVELS["Developing"]:
            level = "Developing"
        
        return {"talent_level": level}
    
    def recommend_role(
        self,
        sport: str,
        skill_score: float,
        strength_score: float,
        stamina_score: float
    ) -> str:
        """
        Recommend an athlete role based on sport and performance metrics.
        
        Args:
            sport: Primary sport
            skill_score: Technical skill score (0-100)
            strength_score: Strength score (0-100)
            stamina_score: Stamina score (0-100)
            
        Returns:
            Recommended role string
        """
        sport_lower = sport.lower() if sport else "unknown"
        
        if sport_lower not in self.SPORT_ROLES:
            return "Multi-sport Athlete"
        
        # Determine dominant metric
        metrics = {
            "skill": skill_score,
            "strength": strength_score,
            "stamina": stamina_score,
        }
        
        dominant = max(metrics, key=metrics.get)
        roles = self.SPORT_ROLES[sport_lower].get(dominant, [])
        
        if roles:
            return roles[0]
        
        return f"{sport} Athlete"


# Global instance
_detector = TalentDetector()


def detect_talent(performance_index: float) -> Dict[str, Any]:
    """Wrapper function to detect talent level."""
    return _detector.detect_talent(performance_index)


def recommend_role(
    sport: str,
    skill_score: float,
    strength_score: float,
    stamina_score: float
) -> str:
    """Wrapper function to recommend athlete role."""
    return _detector.recommend_role(sport, skill_score, strength_score, stamina_score)
