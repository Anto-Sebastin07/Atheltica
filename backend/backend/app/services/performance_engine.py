KEYWORD_MAP = {
    "stamina": [
        "marathon",
        "endurance",
        "triathlon",
        "cycling",
        "long distance",
        "stamina",
    ],
    "strength": [
        "powerlifting",
        "weightlifting",
        "bench press",
        "deadlift",
        "strength",
        "gym",
    ],
    "skill": [
        "technical",
        "champion",
        "tournament",
        "medal",
        "winner",
        "skill",
    ],
}

CATEGORY_WEIGHT = {
    "stamina": 40,
    "strength": 30,
    "skill": 30,
}

LEVEL_SCORES = {
    "district": 20,
    "state": 50,
    "national": 100,
}

ACHIEVEMENT_SCORES = {
    "winner": 50,
    "runner-up": 30,
    "participant": 10,
}


def calculate_scores(text: str):
    text = (text or "").lower()

    stamina = sum(1 for k in KEYWORD_MAP["stamina"] if k in text)
    strength = sum(1 for k in KEYWORD_MAP["strength"] if k in text)
    skill = sum(1 for k in KEYWORD_MAP["skill"] if k in text)

    return {
        "stamina": stamina * 10,
        "strength": strength * 10,
        "skill": skill * 10,
    }


def calculate_performance_index(scores):
    stamina = scores["stamina"]
    strength = scores["strength"]
    skill = scores["skill"]

    return stamina * 0.4 + strength * 0.3 + skill * 0.3


def score_from_ai(data):
    stamina = len(data.get("stamina_keywords", [])) * 10
    strength = len(data.get("strength_keywords", [])) * 10
    skill = len(data.get("skill_keywords", [])) * 10

    competition_level = str(data.get("competition_level", "")).strip().lower()
    achievement = str(data.get("achievement", "")).strip().lower()

    level_score = LEVEL_SCORES.get(competition_level, 0)
    achievement_score = ACHIEVEMENT_SCORES.get(achievement, 0)

    return {
        "stamina": stamina,
        "strength": strength,
        "skill": skill,
        "bonus": level_score + achievement_score,
    }
