import io
import json
import os
import shutil
import uuid
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from PIL import Image
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, get_db
from app.core.config import UPLOAD_DIR
from app.models.achievement import Achievement
from app.models.athlete_performance import AthletePerformance
from app.models.sports_profile import SportsProfile
from app.models.user import User
from app.services.ai_certificate_analyzer import analyze_certificate
from app.services.performance_engine import score_from_ai
from app.services.talent_engine import detect_talent, recommend_role

router = APIRouter(prefix="/media", tags=["Media"])

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
ALLOWED_VIDEO_TYPES = {"video/mp4", "video/webm", "video/quicktime"}
MEDIA_DIR = UPLOAD_DIR
BASE_URL = "http://localhost:8000"


def _user_dir(base: str, user_id: str) -> str:
    path = os.path.join(MEDIA_DIR, base, user_id)
    os.makedirs(path, exist_ok=True)
    return path


def _certificate_url_to_path(url: str) -> str | None:
    if not url:
        return None

    try:
        parsed = urlparse(url)
        path = parsed.path or url
    except Exception:
        path = url

    marker = "/media/"
    if marker not in path:
        return None

    rel = path.split(marker, 1)[1].lstrip("/\\")
    rel_parts = rel.replace("\\", "/").split("/")
    if len(rel_parts) < 3 or rel_parts[0] != "certificates":
        return None

    return os.path.join(MEDIA_DIR, *rel_parts)


@router.post("/upload")
async def upload_media(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_IMAGE_TYPES and file.content_type not in ALLOWED_VIDEO_TYPES:
        raise HTTPException(status_code=400, detail="Invalid file type")

    ext = file.filename.split(".")[-1] if file.filename and "." in file.filename else "bin"
    filename = f"{uuid.uuid4()}.{ext}"

    media_type = "image" if file.content_type in ALLOWED_IMAGE_TYPES else "video"
    folder = "uploads" if media_type == "image" else "videos"

    dest_dir = _user_dir(folder, str(current_user.user_id))
    dest_path = os.path.join(dest_dir, filename)

    with open(dest_path, "wb") as out:
        shutil.copyfileobj(file.file, out)

    url = f"{BASE_URL}/media/{folder}/{current_user.user_id}/{filename}"
    return {"url": url, "filename": filename, "media_type": media_type}


@router.post("/upload-certificate")
async def upload_certificate(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=400, detail="Invalid file type")

    contents = await file.read()
    img = Image.open(io.BytesIO(contents)).convert("RGB")
    if img.width > 1200:
        ratio = 1200 / img.width
        img = img.resize((1200, int(img.height * ratio)), Image.LANCZOS)

    filename = f"{uuid.uuid4()}.jpg"
    user_dir = _user_dir("certificates", str(current_user.user_id))
    dest_path = os.path.join(user_dir, filename)
    img.save(dest_path, "JPEG", quality=85, optimize=True)

    try:
        analysis = analyze_certificate(dest_path)
    except Exception as exc:
        print("AI certificate analysis failed:", str(exc))
        analysis = {}

    if isinstance(analysis, str):
        try:
            analysis = json.loads(analysis)
        except Exception:
            analysis = {}

    print("AI certificate analysis:", analysis)

    perf = (
        db.query(AthletePerformance)
        .filter(AthletePerformance.user_id == current_user.user_id)
        .first()
    )
    if not perf:
        perf = AthletePerformance(user_id=current_user.user_id)
        db.add(perf)
        db.flush()

    achievements = (
        db.query(Achievement)
        .filter(Achievement.user_id == current_user.user_id)
        .all()
    )

    certificate_paths = []
    for ach in achievements:
        cert_path = _certificate_url_to_path(ach.certificate_url)
        if cert_path and os.path.isfile(cert_path):
            certificate_paths.append(cert_path)

    # Include current upload even before an achievement record is created.
    if os.path.isfile(dest_path):
        certificate_paths.append(dest_path)

    # Remove duplicates while preserving order.
    certificate_paths = list(dict.fromkeys(certificate_paths))

    stamina_total = 0.0
    strength_total = 0.0
    skill_total = 0.0
    bonus_total = 0.0

    for cert_path in certificate_paths:
        try:
            cert_analysis = analyze_certificate(cert_path)
        except Exception as exc:
            print("Certificate analysis failed during recompute:", cert_path, str(exc))
            cert_analysis = {}

        if isinstance(cert_analysis, str):
            try:
                cert_analysis = json.loads(cert_analysis)
            except Exception:
                cert_analysis = {}

        cert_scores = score_from_ai(cert_analysis)
        stamina_total += float(cert_scores.get("stamina", 0))
        strength_total += float(cert_scores.get("strength", 0))
        skill_total += float(cert_scores.get("skill", 0))
        bonus_total += float(cert_scores.get("bonus", 0))

    stamina_total = min(100.0, stamina_total)
    strength_total = min(100.0, strength_total)
    skill_total = min(100.0, skill_total)

    print("Recomputed totals:", stamina_total, strength_total, skill_total, bonus_total)

    perf.stamina_score = stamina_total
    perf.strength_score = strength_total
    perf.skill_score = skill_total
    perf.performance_index = float(
        (0.4 * stamina_total)
        + (0.3 * strength_total)
        + (0.3 * skill_total)
        + bonus_total
    )
    perf.talent_level = detect_talent(perf.performance_index)["talent_level"]

    sport = (
        db.query(SportsProfile.sport)
        .filter(SportsProfile.user_id == current_user.user_id)
        .scalar()
    )
    perf.recommended_role = recommend_role(
        sport or "",
        perf.skill_score,
        perf.strength_score,
        perf.stamina_score,
    )
    db.commit()

    url = f"{BASE_URL}/media/certificates/{current_user.user_id}/{filename}"
    return {"url": url, "filename": filename}


@router.post("/upload-photo")
async def upload_profile_photo(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=400, detail="Invalid image type")

    contents = await file.read()
    img = Image.open(io.BytesIO(contents)).convert("RGB")
    img.thumbnail((400, 400), Image.LANCZOS)

    filename = f"{uuid.uuid4()}.jpg"
    user_dir = _user_dir("photos", str(current_user.user_id))
    dest_path = os.path.join(user_dir, filename)
    img.save(dest_path, "JPEG", quality=85, optimize=True)

    url = f"{BASE_URL}/media/photos/{current_user.user_id}/{filename}"
    current_user.profile_photo = url
    db.commit()

    return {"url": url, "filename": filename}


@router.get("/")
def list_media(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    items = []
    user_id = str(current_user.user_id)

    for folder, media_type in [("uploads", "image"), ("videos", "video"), ("certificates", "certificate"), ("photos", "image")]:
        path = os.path.join(MEDIA_DIR, folder, user_id)
        if not os.path.isdir(path):
            continue
        for name in os.listdir(path):
            url = f"{BASE_URL}/media/{folder}/{user_id}/{name}"
            items.append({"filename": name, "url": url, "media_type": media_type})

    return items
