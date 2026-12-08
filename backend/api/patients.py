"""Patient management and dashboard statistics routes."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, or_
from sqlalchemy.orm import Session

from database.connection import get_db
from models.assessment import Assessment
from models.doctor import Doctor
from models.family_member import FamilyMember
from models.patient import Patient
from schemas.patient import PatientCreate, PatientResponse, PatientUpdate
from services.auth_service import get_current_doctor

router = APIRouter(tags=["Patients & Dashboard"])


def _generate_patient_code(db: Session) -> str:
    last_patient = db.query(Patient).order_by(Patient.id.desc()).first()
    next_num = 1001 if not last_patient else 1001 + last_patient.id
    candidate = f"GB-{next_num}"
    while db.query(Patient).filter(Patient.patient_code == candidate).first():
        next_num += 1
        candidate = f"GB-{next_num}"
    return candidate


@router.get("/api/dashboard/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor),
):
    """Return live dashboard KPIs, charts, recent patients, and recent activity from SQLite."""
    patients = db.query(Patient).order_by(desc(Patient.updated_at)).all()
    assessments = db.query(Assessment).order_by(desc(Assessment.created_at)).all()

    total_patients = len(patients)
    total_assessments = len(assessments)
    cases_requiring_review = sum(
        1 for p in patients if p.assessment_status in ("Requires Review", "Pending Testing")
    )
    recent_assessments_count = sum(1 for a in assessments if a.status == "Completed")

    status_counts = {}
    for p in patients:
        key = p.assessment_status or "Requires Review"
        status_counts[key] = status_counts.get(key, 0) + 1

    condition_counts = {}
    for a in assessments:
        condition_counts[a.condition_name] = condition_counts.get(a.condition_name, 0) + 1

    recent_activity = []
    for a in assessments[:6]:
        patient_obj = db.query(Patient).filter(Patient.id == a.patient_id).first()
        recent_activity.append(
            {
                "id": f"assess-{a.id}",
                "type": "assessment",
                "title": f"{a.condition_name} assessment — {patient_obj.full_name if patient_obj else 'Patient'}",
                "status": a.status,
                "timestamp": a.created_at.isoformat(),
                "detail": a.result_summary[:110] + ("..." if len(a.result_summary) > 110 else ""),
            }
        )

    return {
        "total_patients": total_patients,
        "total_assessments": total_assessments,
        "cases_requiring_review": cases_requiring_review,
        "recent_assessments_count": recent_assessments_count,
        "status_breakdown": [
            {"label": k, "count": v} for k, v in status_counts.items()
        ],
        "condition_breakdown": [
            {"label": k, "count": v} for k, v in condition_counts.items()
        ],
        "recent_patients": [PatientResponse.model_validate(p) for p in patients[:6]],
        "recent_activity": recent_activity,
    }


@router.get("/api/patients", response_model=List[PatientResponse])
def list_patients(
    q: Optional[str] = Query(None, description="Search by name, patient code, or partner"),
    status_filter: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor),
):
    """List patients with optional search and assessment status filter."""
    query = db.query(Patient)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Patient.full_name.ilike(pattern),
                Patient.patient_code.ilike(pattern),
                Patient.partner_name.ilike(pattern),
                Patient.known_genetic_conditions.ilike(pattern),
            )
        )
    if status_filter and status_filter != "All":
        query = query.filter(Patient.assessment_status == status_filter)
    return query.order_by(desc(Patient.updated_at)).all()


@router.post("/api/patients", response_model=PatientResponse, status_code=status.HTTP_201_CREATED)
def create_patient(
    payload: PatientCreate,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor),
):
    """Create a new patient record and initialize baseline Patient & Partner tree nodes."""
    code = (payload.patient_code or "").strip() or _generate_patient_code(db)
    if db.query(Patient).filter(Patient.patient_code == code).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Patient ID '{code}' already exists.",
        )

    data = payload.model_dump()
    data["patient_code"] = code
    patient = Patient(**data, created_by_doctor_id=current_doctor.id)
    db.add(patient)
    db.flush()

    # Map initial patient & partner nodes into Generation 3 of family tree
    def _map_status(raw: Optional[str]) -> str:
        val = (raw or "unknown").lower()
        if val in ("affected", "aa"):
            return "affected"
        if val in ("carrier", "confirmed_carrier", "aa_carrier", "heterozygous"):
            return "confirmed_carrier"
        if val in ("non_carrier", "no_known_condition"):
            return "no_known_condition"
        return "unknown"

    db.add(
        FamilyMember(
            patient_id=patient.id,
            name=patient.full_name,
            relationship_type="Patient",
            lineage="patient",
            generation=3,
            known_condition=patient.known_genetic_conditions or "None reported",
            genetic_status=_map_status(patient.carrier_status),
            notes="Primary patient intake record.",
        )
    )
    if patient.partner_name:
        db.add(
            FamilyMember(
                patient_id=patient.id,
                name=patient.partner_name,
                relationship_type="Partner",
                lineage="partner",
                generation=3,
                known_condition=patient.known_genetic_conditions or "None reported",
                genetic_status=_map_status(patient.partner_carrier_status),
                notes=patient.partner_medical_history or "Partner intake record.",
            )
        )

    db.commit()
    db.refresh(patient)
    return patient


@router.get("/api/patients/{patient_id}", response_model=PatientResponse)
def get_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor),
):
    """Fetch a single patient profile by numeric ID."""
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")
    return patient


@router.put("/api/patients/{patient_id}", response_model=PatientResponse)
def update_patient(
    patient_id: int,
    payload: PatientUpdate,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor),
):
    """Update an existing patient and partner record."""
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(patient, field, value)

    db.commit()
    db.refresh(patient)
    return patient


@router.delete("/api/patients/{patient_id}", status_code=status.HTTP_200_OK)
def delete_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor),
):
    """Delete a patient record along with cascaded family history and assessments."""
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    db.delete(patient)
    db.commit()
    return {"status": "deleted", "patient_id": patient_id}
