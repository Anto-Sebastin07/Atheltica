"""
Analytics Calculation Service for ATHLETICA Platform

Calculates athlete performance scores based on achievements.
"""

from typing import Dict, Any


def calculate_performance(achievements: list) -> Dict[str, Any]:
    """
    Calculate athlete performance metrics from achievements.
    
    Args:
        achievements: List of Achievement objects
        
    Returns:
        Dict with stamina, strength, skill, and overall scores
    """
    stamina = 0
    strength = 0
    skill = 0

    for ach in achievements:
        # Combine title and description for text analysis
        text = ""
        if ach.title:
            text += ach.title.lower() + " "
        if ach.description:
            text += ach.description.lower()
        
        text = text.lower()

        # Sport-based scoring
        if "football" in text:
            skill += 20
            stamina += 10

        if "athletics" in text or "running" in text:
            stamina += 20

        if "basketball" in text:
            skill += 15
            strength += 10

        # Level-based scoring
        if "national" in text:
            skill += 40
        elif "state" in text:
            skill += 25
        elif "district" in text:
            skill += 10
        
        # Additional keywords
        if "champion" in text:
            skill += 15
        
        if "gold" in text or "first" in text:
            skill += 10
        
        if "swimming" in text or "swimmer" in text:
            stamina += 20
        
        if "wrestling" in text or "boxing" in text:
            strength += 20

    # Cap scores at 100
    stamina = min(stamina, 100)
    strength = min(strength, 100)
    skill = min(skill, 100)

    # Calculate weighted overall score
    overall = int((skill * 0.4) + (strength * 0.3) + (stamina * 0.3))

    return {
        "stamina": stamina,
        "strength": strength,
        "skill": skill,
        "overall": overall
    }
