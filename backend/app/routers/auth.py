from datetime import timedelta
import logging

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.auth.dependencies import get_db
from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password
from app.models.sports_profile import SportsProfile
from app.models.user import User, UserRole as ModelUserRole
from app.schemas.user import RegisterRequest, UserLogin

router = APIRouter(prefix="/auth", tags=["Authentication"])
logger = logging.getLogger(__name__)


@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = str(payload.email).strip().lower()
    password = payload.password
    name = payload.name.strip()
    role = payload.role.value
    location = payload.location or ""

    logger.info(
        "Registration attempt: email=%s role=%s has_location=%s",
        email,
        role,
        bool(location),
    )
    print(f"[AUTH][REGISTER] payload email={email} role={role} has_location={bool(location)}")

    if not email or not password or not name:
        raise HTTPException(status_code=400, detail="name, email, and password are required")

    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        name=name,
        email=email,
        password_hash=hash_password(password),
        role=ModelUserRole(role),
        location=location,
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        profile = SportsProfile(user_id=new_user.user_id)
        db.add(profile)
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        logger.exception("Registration failed with integrity error for email=%s", email)
        print(f"[AUTH][REGISTER][DB_ERROR] integrity error for email={email}: {exc}")
        raise HTTPException(status_code=400, detail="Email already registered")
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Registration failed with DB error for email=%s: %s", email, str(exc))
        print(f"[AUTH][REGISTER][DB_ERROR] sql error for email={email}: {exc}")
        raise HTTPException(status_code=500, detail="Database error while creating user")

    return {
        "message": "User registered successfully",
        "user_id": str(new_user.user_id),
        "email": new_user.email,
        "name": new_user.name,
        "role": new_user.role.value if hasattr(new_user.role, "value") else str(new_user.role),
    }


@router.post("/login", response_model=dict)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username.strip().lower()).first()

    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        data={"sub": str(user.user_id)},
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/login/json", response_model=dict)
def login_json(login_data: UserLogin, db: Session = Depends(get_db)):
    email = str(login_data.email).strip().lower()
    password = login_data.password

    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    access_token = create_access_token(
        data={"sub": str(user.user_id)},
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    return {"access_token": access_token, "token_type": "bearer"}
