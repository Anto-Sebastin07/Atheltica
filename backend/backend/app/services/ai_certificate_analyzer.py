import cv2
import pytesseract

# Windows Tesseract path (adjust if needed)
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


def analyze_certificate(image_path):
    try:
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Unable to read image: {image_path}")

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        thresh = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)[1]

        text = pytesseract.image_to_string(thresh)

        print("OCR TEXT:", text)

        text = text.lower()

        stamina_keywords = []
        strength_keywords = []
        skill_keywords = []

        STAMINA = [
            "endurance",
            "stamina",
            "fitness",
            "running",
            "soccer",
            "football",
        ]
        STRENGTH = [
            "power",
            "strength",
            "defense",
            "defender",
        ]
        SKILL = [
            "winner",
            "champion",
            "medal",
            "tournament",
            "certificate",
        ]

        for k in STAMINA:
            if k in text:
                stamina_keywords.append(k)

        for k in STRENGTH:
            if k in text:
                strength_keywords.append(k)

        for k in SKILL:
            if k in text:
                skill_keywords.append(k)

        level = "district"
        if "state" in text:
            level = "state"
        if "national" in text:
            level = "national"

        achievement = "participant"
        if "winner" in text:
            achievement = "winner"
        elif "runner up" in text or "runner-up" in text:
            achievement = "runner-up"

        return {
            "stamina_keywords": stamina_keywords,
            "strength_keywords": strength_keywords,
            "skill_keywords": skill_keywords,
            "competition_level": level,
            "achievement": achievement,
        }

    except Exception as e:
        print("OCR analysis failed:", e)

        return {
            "stamina_keywords": [],
            "strength_keywords": [],
            "skill_keywords": [],
            "competition_level": "district",
            "achievement": "participant",
        }
