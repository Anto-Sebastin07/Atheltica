import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, ForeignKey, UniqueConstraint
from app.database.base import Base
from app.database.guid import GUID


class Job(Base):
    __tablename__ = "jobs"

    job_id = Column(GUID(), primary_key=True, default=uuid.uuid4, index=True)
    company_name = Column(String(255), nullable=False)
    role = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    location = Column(String(255), nullable=True)
    job_type = Column(String(100), nullable=True)  # full-time, part-time, contract
    sport = Column(String(100), nullable=True)
    salary_range = Column(String(100), nullable=True)
    posted_by = Column(GUID(), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class JobApplication(Base):
    """Tracks which users have applied to which jobs."""
    __tablename__ = "job_applications"
    __table_args__ = (UniqueConstraint("job_id", "user_id", name="uq_job_applicant"),)

    application_id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    job_id = Column(GUID(), ForeignKey("jobs.job_id", ondelete="CASCADE"), nullable=False)
    user_id = Column(GUID(), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    status = Column(String(50), default="pending")  # pending, reviewed, accepted, rejected
    applied_at = Column(DateTime, default=datetime.utcnow, nullable=False)
