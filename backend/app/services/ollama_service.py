"""Ollama-backed certificate analysis helpers."""

import json
import logging
import os
import re

try:
    import requests
except ImportError:  # pragma: no cover - optional dependency for Ollama integration
    requests = None

logger = logging.getLogger(__name__)

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen3-coder:30b")
REQUEST_TIMEOUT = 60

PROMPT_TEMPLATE = """You are an AI sports performance evaluator.

Analyze the following athlete certificate text and extract structured performance insights.

Certificate Text:
\"\"\"
{ocr_text}
\"\"\"

Tasks:

1. Identify:
- sport (the primary sport mentioned)
- level (school/district/state/national/international)
- achievement (winner/runner-up/participant)

2. Detect performance attributes:
- stamina indicators (endurance sports like football, marathon, cycling)
- strength indicators (weightlifting, wrestling, boxing)
- skill indicators (technical sports like cricket, badminton, tennis)

3. Assign scores:
- stamina_score (0-100)
- strength_score (0-100)
- skill_score (0-100)
- bonus_score (based on competition level + achievement, range 0-100)

4. Compute:
performance_index = 0.4 * stamina_score + 0.3 * strength_score + 0.3 * skill_score + bonus_score

5. Classify talent level:
- Beginner (performance_index < 50)
- Intermediate (50-64)
- Advanced (65-79)
- Elite (80+)

STRICT RULES:
- Output ONLY valid JSON
- No explanation text before or after the JSON
- No markdown code fences
- No extra words

FORMAT:

{{
  "sport": "",
  "level": "",
  "achievement": "",
  "stamina_score": 0,
  "strength_score": 0,
  "skill_score": 0,
  "bonus_score": 0,
  "performance_index": 0,
  "talent_level": ""
}}"""


def _clean_ocr_text(raw_text: str) -> str:
    text = raw_text.replace("\n", " ").replace("\r", " ")
    text = re.sub(r"\s+", " ", text)
    return text.strip().lower()


def _extract_json(raw_response: str) -> dict:
    try:
        return json.loads(raw_response.strip())
    except (json.JSONDecodeError, TypeError):
        pass

    match = re.search(r"\{[\s\S]*\}", raw_response)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass

    cleaned = re.sub(r"```(?:json)?", "", raw_response).strip()
    match = re.search(r"\{[\s\S]*\}", cleaned)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass

    logger.error("Failed to parse JSON from LLM response: %s", raw_response[:500])
    return {}


def _validate_scores(data: dict) -> dict:
    required_keys = {
        "sport": "",
        "level": "district",
        "achievement": "participant",
        "stamina_score": 0,
        "strength_score": 0,
        "skill_score": 0,
        "bonus_score": 0,
        "performance_index": 0,
        "talent_level": "Beginner",
    }

    result = {}
    for key, default in required_keys.items():
        value = data.get(key, default)

        if key.endswith("_score"):
            try:
                value = max(0, min(100, float(value)))
            except (TypeError, ValueError):
                value = float(default)

        if key == "performance_index":
            try:
                value = max(0.0, float(value))
            except (TypeError, ValueError):
                value = 0.0

        result[key] = value

    return result


def analyze_certificate_with_llm(ocr_text: str) -> dict:
    if requests is None:
        raise RuntimeError(
            "The 'requests' package is not installed, so Ollama analysis is unavailable."
        )

    cleaned_text = _clean_ocr_text(ocr_text)
    if not cleaned_text:
        raise ValueError("OCR text is empty; cannot analyze.")

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": OLLAMA_MODEL,
            "prompt": PROMPT_TEMPLATE.format(ocr_text=cleaned_text),
            "stream": False,
        },
        timeout=REQUEST_TIMEOUT,
    )
    if response.status_code != 200:
        raise RuntimeError(f"Ollama failed: {response.text}")

    response_data = response.json()
    raw_answer = response_data.get("response", "")
    logger.info("Ollama raw response: %s", raw_answer[:500])

    parsed = _extract_json(raw_answer)
    if not parsed:
        raise ValueError(f"LLM returned unparseable response: {raw_answer[:200]}")

    validated = _validate_scores(parsed)
    logger.info("LLM analysis result: %s", json.dumps(validated, indent=2))
    return validated
