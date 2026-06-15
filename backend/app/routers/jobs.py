from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.auth.dependencies import get_current_user, get_db
from app.models.job import Job, JobApplication
from app.models.user import User

router = APIRouter(prefix="/jobs", tags=["Jobs"])


def serialize_job(job: Job) -> dict:
    return {
        "job_id": str(job.job_id),
        "company_name": job.company_name,
        "role": job.role,
        "description": job.description,
        "location": job.location,
        "job_type": job.job_type,
        "sport": job.sport,
        "salary_range": job.salary_range,
        "posted_by": str(job.posted_by) if job.posted_by else None,
        "created_at": job.created_at.isoformat() if job.created_at else None,
    }


def serialize_application(app: JobApplication) -> dict:
    return {
        "application_id": str(app.application_id),
        "job_id": str(app.job_id),
        "user_id": str(app.user_id),
        "status": app.status,
        "applied_at": app.applied_at.isoformat() if app.applied_at else None,
    }


@router.get("/")
def get_jobs(
    skip: int = 0,
    limit: int = 20,
    sport: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Job)
    if sport:
        query = query.filter(Job.sport.ilike(f"%{sport}%"))
    jobs = query.order_by(Job.created_at.desc()).offset(skip).limit(limit).all()
    return [serialize_job(job) for job in jobs]


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_job(data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    company_name = (data.get("company_name") or "").strip()
    role = (data.get("role") or "").strip()
    if not company_name or not role:
        raise HTTPException(status_code=400, detail="company_name and role are required")

    job = Job(
        company_name=company_name,
        role=role,
        description=data.get("description"),
        location=data.get("location"),
        job_type=data.get("job_type"),
        sport=data.get("sport"),
        salary_range=data.get("salary_range"),
        posted_by=current_user.user_id,
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return serialize_job(job)


@router.get("/{job_id}")
def get_job(job_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        job_uuid = UUID(job_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid job ID")

    job = db.query(Job).filter(Job.job_id == job_uuid).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return serialize_job(job)


@router.post("/{job_id}/apply", status_code=status.HTTP_201_CREATED)
def apply_to_job(job_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        job_uuid = UUID(job_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid job ID")

    existing = db.query(JobApplication).filter(JobApplication.job_id == job_uuid, JobApplication.user_id == current_user.user_id).first()
    if existing:
        return serialize_application(existing)

    app = JobApplication(job_id=job_uuid, user_id=current_user.user_id, status="pending")
    db.add(app)
    db.commit()
    db.refresh(app)
    return serialize_application(app)


@router.get("/my-applications")
def get_my_applications(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    applications = db.query(JobApplication).filter(JobApplication.user_id == current_user.user_id).all()
    return [serialize_application(app) for app in applications]


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        job_uuid = UUID(job_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid job ID")

    job = db.query(Job).filter(Job.job_id == job_uuid, Job.posted_by == current_user.user_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or not authorized")

    db.delete(job)
    db.commit()
    return None
