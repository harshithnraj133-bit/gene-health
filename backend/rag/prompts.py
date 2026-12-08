"""Phase 4: De-identified prompt builder and clinical grounding rules for RAG."""

from typing import Any, Dict, List, Optional

from models.assessment import Assessment
from models.family_member import FamilyMember
from models.patient import Patient


def build_deidentified_patient_context(
    patient: Optional[Patient],
    family_members: List[FamilyMember],
    latest_assessment: Optional[Assessment],
) -> Dict[str, Any]:
    """Construct anonymized clinical context with ZERO identifiable PII/PHI.

    Never includes patient_code, full_name, partner_name, email, phone, address,
    or family member names.
    """
    if not patient:
        return {
            "mode": "general_reference",
            "primary_condition": None,
            "parental_carrier_status": None,
            "unknown_family_nodes": 0,
            "engine_assessment": None,
        }

    unknown_relatives = [
        m.relationship_type for m in family_members if m.genetic_status == "unknown"
    ]
    affected_relatives = [
        f"{m.relationship_type} ({m.known_condition})"
        for m in family_members
        if m.genetic_status == "affected"
    ]
    carrier_relatives = [
        f"{m.relationship_type} ({m.known_condition})"
        for m in family_members
        if m.genetic_status == "confirmed_carrier"
    ]

    engine_summary = None
    if latest_assessment:
        engine_summary = {
            "condition_name": latest_assessment.condition_name,
            "inheritance_pattern": latest_assessment.inheritance_pattern,
            "mother_genotype": latest_assessment.mother_genotype,
            "father_genotype": latest_assessment.father_genotype,
            "status": latest_assessment.status,
            "affected_probability": latest_assessment.affected_probability,
            "carrier_probability": latest_assessment.carrier_probability,
            "unaffected_non_carrier_probability": latest_assessment.unaffected_non_carrier_probability,
            "missing_information": latest_assessment.missing_information,
        }

    return {
        "mode": "deidentified_patient_case",
        "primary_condition": patient.primary_condition_interest,
        "patient_carrier_status": patient.carrier_status,
        "partner_carrier_status": patient.partner_carrier_status,
        "unknown_status_flag": bool(
            (patient.carrier_status or "").lower() == "unknown"
            or (patient.partner_carrier_status or "").lower() == "unknown"
            or patient.unknown_genetic_status
        ),
        "unknown_status_note": patient.unknown_genetic_status or "",
        "unknown_relative_relationships": unknown_relatives,
        "affected_relative_relationships": affected_relatives,
        "carrier_relative_relationships": carrier_relatives,
        "engine_assessment": engine_summary,
    }


def build_rag_prompt(
    question: str,
    deidentified_context: Dict[str, Any],
    retrieved_chunks: List[Dict[str, Any]],
) -> str:
    """Create a grounded prompt enforcing citation rules and clinical guardrails."""
    evidence_block = "\n\n".join(
        f"[{c['chunk_id']}] ({c['source_title']} | Section: {c['section_heading']} | URL: {c['source_url']})\n{c['text']}"
        for c in retrieved_chunks
    )

    return f"""You are GeneBridge AI's Clinical Reference Assistant (educational decision-support prototype).

STRICT SAFETY & GROUNDING RULES:
1. Answer ONLY using facts present in the RETRIEVED EVIDENCE CHUNKS and DETERMINISTIC ENGINE OUTPUT below.
2. NEVER invent genetic probabilities, diagnoses, or citations. Only quote probabilities computed by the deterministic engine.
3. Clearly distinguish:
   - Pre-conception carrier screening (before pregnancy)
   - Prenatal screening (risk estimation during pregnancy)
   - Prenatal diagnostic testing (CVS/amniocentesis to confirm fetal genotype)
4. Family history alone NEVER confirms or proves carrier status; Unknown status is NOT non-carrier.
5. Cite chunk IDs inline like [MP-BETA-THAL__C001] for factual statements.
6. End with a brief reminder that outputs require qualified clinician review.

DE-IDENTIFIED CLINICAL CONTEXT (NO PII):
{deidentified_context}

RETRIEVED EVIDENCE CHUNKS:
{evidence_block}

CLINICIAN/USER QUESTION:
{question}
"""
