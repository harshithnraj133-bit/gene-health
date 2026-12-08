"""Assessment PDF report generation routes (Doctor with consent or Patient own report)."""

from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy import desc
from sqlalchemy.orm import Session

from database.connection import get_db
from models.assessment import Assessment
from models.doctor import Doctor
from models.family_member import FamilyMember
from models.patient import Patient
from schemas.genetics import ReportGenerateRequest
from security.encryption import decrypt_field
from services.audit_service import record_audit_event
from services.auth_service import get_current_actor, verify_doctor_patient_consent
from services.report_service import generate_assessment_pdf

router = APIRouter(prefix="/api/reports", tags=["Assessment Reports"])


@router.post("/generate")
def generate_report(
    payload: ReportGenerateRequest,
    db: Session = Depends(get_db),
    actor: Dict[str, Any] = Depends(get_current_actor),
):
    """Generate and stream a downloadable ReportLab PDF assessment report."""
    if actor["role"] == "patient":
        if actor["patient_id"] != payload.patient_id:
            raise HTTPException(status_code=403, detail="Patients can only download their own reports.")
        doctor = None
    else:
        verify_doctor_patient_consent(db, actor["id"], payload.patient_id)
        doctor = db.query(Doctor).filter(Doctor.id == actor["id"]).first()

    patient = db.query(Patient).filter(Patient.id == payload.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    # Decrypt sensitive patient contact/results fields in memory for PDF rendering
    original_phone = patient.contact_phone
    patient.contact_phone = decrypt_field(original_phone)

    family_members = (
        db.query(FamilyMember)
        .filter(FamilyMember.patient_id == patient.id)
        .order_by(FamilyMember.generation.asc(), FamilyMember.lineage.asc())
        .all()
    )

    assessment = None
    if payload.assessment_id is not None:
        assessment = (
            db.query(Assessment)
            .filter(Assessment.id == payload.assessment_id, Assessment.patient_id == patient.id)
            .first()
        )
        if not assessment:
            raise HTTPException(status_code=404, detail="Assessment not found for this patient.")
    else:
        assessment = (
            db.query(Assessment)
            .filter(Assessment.patient_id == patient.id)
            .order_by(desc(Assessment.created_at))
            .first()
        )

    pdf_bytes = generate_assessment_pdf(
        patient=patient,
        family_members=family_members,
        assessment=assessment,
        doctor=doctor,
    )
    patient.contact_phone = original_phone

    record_audit_event(
        db,
        actor_role=actor["role"],
        actor_id=actor["id"],
        actor_email=actor["email"],
        action="generate_pdf_report",
        resource_type="patient",
        resource_id=str(patient.id),
    )

    filename = f"GeneBridge_Assessment_{patient.patient_code}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
