"""Doctor authentication and profile routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.connection import get_db
from models.doctor import Doctor
from schemas.auth import (
    AuthTokenResponse,
    DoctorLoginRequest,
    DoctorProfileUpdate,
    DoctorRegisterRequest,
    DoctorResponse,
    ForgotPasswordRequest,
)
from services.auth_service import (
    create_access_token,
    get_current_doctor,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=AuthTokenResponse, status_code=status.HTTP_201_CREATED)
def register_doctor(payload: DoctorRegisterRequest, db: Session = Depends(get_db)):
    """Register a new doctor account (passwords hashed with PBKDF2-HMAC-SHA256)."""
    normalized_email = payload.email.strip().lower()
    existing = db.query(Doctor).filter(Doctor.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    doctor = Doctor(
        full_name=payload.full_name.strip(),
        email=normalized_email,
        hashed_password=hash_password(payload.password),
        specialty=payload.specialty or "Clinical Genetics & Pre-Conception Care",
        medical_license_id=payload.medical_license_id or "DEMO-MED-NEW",
        clinic_name=payload.clinic_name or "GeneBridge Academic Genetics Center",
        phone=payload.phone or "+1-555-0199",
        is_demo=False,
    )
    db.add(doctor)
    db.commit()
    db.refresh(doctor)

    token = create_access_token(doctor.id, doctor.email)
    return AuthTokenResponse(access_token=token, doctor=DoctorResponse.model_validate(doctor))


@router.post("/login", response_model=AuthTokenResponse)
def login_doctor(payload: DoctorLoginRequest, db: Session = Depends(get_db)):
    """Authenticate a doctor account and issue a Bearer JWT token."""
    normalized_email = payload.email.strip().lower()
    doctor = db.query(Doctor).filter(Doctor.email == normalized_email).first()
    if not doctor or not verify_password(payload.password, doctor.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(doctor.id, doctor.email)
    return AuthTokenResponse(access_token=token, doctor=DoctorResponse.model_validate(doctor))


@router.get("/me", response_model=DoctorResponse)
def get_me(current_doctor: Doctor = Depends(get_current_doctor)):
    """Return the authenticated doctor profile."""
    return current_doctor


@router.put("/profile", response_model=DoctorResponse)
def update_profile(
    payload: DoctorProfileUpdate,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor),
):
    """Update the authenticated doctor profile."""
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(current_doctor, field, value)
    db.commit()
    db.refresh(current_doctor)
    return current_doctor


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest):
    """Academic MVP placeholder for password reset workflow."""
    return {
        "status": "demo_notice",
        "message": (
            f"Password reset flow simulated for {payload.email}. "
            "Email delivery is disabled in this local academic MVP; please use the seeded demo "
            "credentials or register a new local test account."
        ),
    }
