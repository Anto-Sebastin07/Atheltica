"""
AI Certificate Analyzer for ATHLETICA

Pipeline: Image → OCR (pytesseract) → Clean Text → Ollama LLM → Structured JSON
Fallback: If Ollama is unavailable, falls back to rule-based keyword scoring.
"""

import logging
import cv2
import pytesseract

from app.services.ollama_service import analyze_certificate_with_llm

logger = logging.getLogger(__name__)

# Windows Tesseract path (adjust if needed)
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


# ── Rule-based fallback (original logic) ─────────────────────────────────────

STAMINA_KEYWORDS = [
    "endurance", "stamina", "fitness", "running", "soccer", "football",
    "marathon", "triathlon", "cycling", "long distance",
]
STRENGTH_KEYWORDS = [
    "power", "strength", "defense", "defender", "weightlifting",
    "powerlifting", "wrestling", "bench press", "deadlift", "gym",
]
SKILL_KEYWORDS = [
    "winner", "champion", "medal", "tournament", "certificate",
    "technical", "skill", "badminton", "cricket", "tennis",
]


def _rule_based_analysis(text: str) -> dict:
    """
    Fallback: Extract scores using keyword matching.
    Returns the SAME shape as the LLM response for compatibility.
    """
    text_lower = text.lower()

    stamina_hits = [k for k in STAMINA_KEYWORDS if k in text_lower]
    strength_hits = [k for k in STRENGTH_KEYWORDS if k in text_lower]
    skill_hits = [k for k in SKILL_KEYWORDS if k in text_lower]

    # Determine level
    level = "district"
    if "international" in text_lower:
        level = "international"
    elif "national" in text_lower:
        level = "national"
    elif "state" in text_lower:
        level = "state"
    elif "school" in text_lower:
        level = "school"

    # Determine achievement
    achievement = "participant"
    if "winner" in text_lower or "champion" in text_lower:
        achievement = "winner"
    elif "runner up" in text_lower or "runner-up" in text_lower:
        achievement = "runner-up"

    # Score calculation (10 pts per keyword hit, capped at 100)
    stamina_score = min(100, len(stamina_hits) * 10)
    strength_score = min(100, len(strength_hits) * 10)
    skill_score = min(100, len(skill_hits) * 10)

    # Bonus from level + achievement
    level_bonus = {
        "school": 5, "district": 10, "state": 20,
        "national": 35, "international": 50,
    }.get(level, 0)
    achievement_bonus = {
        "winner": 25, "runner-up": 15, "participant": 5,
    }.get(achievement, 0)
    bonus_score = level_bonus + achievement_bonus

    performance_index = (
        0.4 * stamina_score
        + 0.3 * strength_score
        + 0.3 * skill_score
        + bonus_score
    )

    # Talent level
    if performance_index >= 80:
        talent_level = "Elite"
    elif performance_index >= 65:
        talent_level = "Advanced"
    elif performance_index >= 50:
        talent_level = "Intermediate"
    else:
        talent_level = "Beginner"

    # Detect sport from text
    sport = "general"
    sport_map = {
        "football": ["football", "soccer"],
        "cricket": ["cricket"],
        "basketball": ["basketball"],
        "tennis": ["tennis"],
        "badminton": ["badminton"],
        "swimming": ["swimming"],
        "athletics": ["athletics", "marathon", "sprinting"],
        "hockey": ["hockey"],
        "boxing": ["boxing"],
        "cycling": ["cycling"],
        "wrestling": ["wrestling"],
        "weightlifting": ["weightlifting", "powerlifting"],
    }
    for s, keywords in sport_map.items():
        if any(kw in text_lower for kw in keywords):
            sport = s
            break

    return {
        "sport": sport,
        "level": level,
        "achievement": achievement,
        "stamina_score": stamina_score,
        "strength_score": strength_score,
        "skill_score": skill_score,
        "bonus_score": bonus_score,
        "performance_index": round(performance_index, 2),
        "talent_level": talent_level,
        # Legacy keys for backward compatibility with score_from_ai()
        "stamina_keywords": stamina_hits,
        "strength_keywords": strength_hits,
        "skill_keywords": skill_hits,
        "competition_level": level,
    }


# ── Main analysis function ───────────────────────────────────────────────────

def analyze_certificate(image_path: str) -> dict:
    """
    Analyze a certificate image and return structured performance data.

    1. Run OCR via pytesseract to extract text
    2. Send text to Ollama LLM (qwen:30b) for intelligent scoring
    3. On LLM failure, fall back to rule-based keyword analysis

    Args:
        image_path: Absolute path to the certificate image file.

    Returns:
        dict with sport, level, achievement, scores, performance_index,
        talent_level, and legacy keyword lists.
    """
    # ── Step 1: OCR Extraction (ALWAYS runs) ──────────────────────────────
    try:
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Unable to read image: {image_path}")

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        thresh = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)[1]

        raw_text = pytesseract.image_to_string(thresh)
        logger.info("OCR extracted text (%d chars): %s", len(raw_text), raw_text[:200])
    except Exception as e:
        logger.error("OCR extraction failed for %s: %s", image_path, e)
        return _rule_based_analysis("")

    if not raw_text or not raw_text.strip():
        logger.warning("OCR returned empty text for %s", image_path)
        return _rule_based_analysis("")

    # ── Step 2: Try LLM Analysis ──────────────────────────────────────────
    try:
        llm_result = analyze_certificate_with_llm(raw_text)
        logger.info("✅ LLM analysis succeeded for %s", image_path)

        # Inject legacy keys so score_from_ai() still works
        llm_result.setdefault("stamina_keywords", [])
        llm_result.setdefault("strength_keywords", [])
        llm_result.setdefault("skill_keywords", [])
        llm_result.setdefault("competition_level", llm_result.get("level", "district"))

        return llm_result

    except Exception as e:
        logger.warning(
            "⚠️ Ollama LLM analysis failed, falling back to rule-based: %s", e
        )

    # ── Step 3: Fallback to Rule-Based ────────────────────────────────────
    fallback_result = _rule_based_analysis(raw_text)
    logger.info("Used rule-based fallback for %s", image_path)
    return fallback_result
