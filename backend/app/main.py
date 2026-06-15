from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
import os

load_dotenv()

from app.core.config import UPLOAD_DIR
from app.core.security import log_password_backend_status
from app.database.base import Base
from app.database.session import engine
from app.routes.upload import router as upload_router

# Ensure SQLAlchemy models are registered before create_all
from app.models import user, sports_profile, skill, post, connection, message, job, achievement, analytics, group, announcement, athlete_performance  # noqa: F401

# Import routers
from app.routers import (
    achievements as achievements_router,
    analytics as analytics_router,
    announcements,
    auth,
    connections,
    groups,
    jobs,
    media,
    messages,
    posts,
    profiles,
    scouts as scouts_router,
    search as search_router,
    users,
)

# Create media directories
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(os.path.join(UPLOAD_DIR, "photos"), exist_ok=True)
os.makedirs(os.path.join(UPLOAD_DIR, "posts"), exist_ok=True)
os.makedirs(os.path.join(UPLOAD_DIR, "videos"), exist_ok=True)
os.makedirs(os.path.join(UPLOAD_DIR, "uploads"), exist_ok=True)
os.makedirs(os.path.join(UPLOAD_DIR, "certificates"), exist_ok=True)

# Recreate tables automatically
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ATHLETICA API",
    description="Sports Professional Networking Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)


@app.on_event("startup")
def startup_event():
    log_password_backend_status()


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8000", "http://127.0.0.1:3000", "http://127.0.0.1:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(profiles.router)
app.include_router(connections.router)
app.include_router(posts.router)
app.include_router(jobs.router)
app.include_router(groups.router)
app.include_router(analytics_router.router)
app.include_router(messages.router)
app.include_router(media.router)
app.include_router(achievements_router.router)
app.include_router(announcements.router)
app.include_router(search_router.router)
app.include_router(scouts_router.router)
app.include_router(upload_router)

# Mount static media files AFTER routers so API endpoints take priority
app.mount("/media", StaticFiles(directory=UPLOAD_DIR), name="media")
app.mount("/static-media", StaticFiles(directory=UPLOAD_DIR), name="legacy-media")


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"status": "error", "message": str(exc)},
    )


@app.get("/", tags=["Root"])
def root():
    return {"status": "ok", "app": "ATHLETICA API", "version": "1.0.0"}


@app.get("/health", tags=["Root"])
def health():
    return {"status": "healthy"}
