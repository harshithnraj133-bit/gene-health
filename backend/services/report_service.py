"""ReportLab PDF generation service for GeneBridge AI assessment reports."""

import io
import json
from datetime import datetime, timezone
from typing import List, Optional

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from genetic_engine.inheritance import (
    DEFAULT_ASSUMPTIONS_AND_LIMITATIONS,
    FAMILY_HISTORY_NOTE,
    PER_PREGNANCY_STATEMENT,
)
from models.assessment import Assessment
from models.doctor import Doctor
from models.family_member import FamilyMember
from models.patient import Patient
from services.assistant_service import CURATED_MEDICAL_REFERENCES


NAVY = colors.HexColor("#0F172A")
TEAL = colors.HexColor("#0D9488")
LIGHT_TEAL = colors.HexColor("#F0FDFA")
LIGHT_BLUE = colors.HexColor("#EFF6FF")
SLATE_BORDER = colors.HexColor("#CBD5E1")
WARN_BG = colors.HexColor("#FEF3C7")
WARN_TEXT = colors.HexColor("#92400E")


def generate_assessment_pdf(
    patient: Patient,
    family_members: List[FamilyMember],
    assessment: Optional[Assessment],
    doctor: Optional[Doctor],
) -> bytes:
    """Render a comprehensive, structured clinical decision-support PDF using ReportLab."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=0.6 * inch,
        leftMargin=0.6 * inch,
        topMargin=0.6 * inch,
        bottomMargin=0.6 * inch,
        title=f"GeneBridge AI Assessment Report - {patient.patient_code}",
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "GBTitle",
        parent=styles["Heading1"],
        fontSize=18,
        textColor=colors.white,
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "GBSubtitle",
        parent=styles["Normal"],
        fontSize=9.5,
        textColor=colors.HexColor("#CCFBF1"),
    )
    section_style = ParagraphStyle(
        "GBSection",
        parent=styles["Heading2"],
        fontSize=12,
        textColor=NAVY,
        spaceBefore=12,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "GBBody",
        parent=styles["Normal"],
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor("#1E293B"),
    )
    disclaimer_style = ParagraphStyle(
        "GBDisclaimer",
        parent=styles["Normal"],
        fontSize=9,
        leading=12.5,
        textColor=WARN_TEXT,
    )

    story = []

    # 1. Header Banner
    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    header_table = Table(
        [
            [
                Paragraph("GeneBridge AI — Genetic Risk Assessment Report", title_style),
            ],
            [
                Paragraph(
                    f"AI-Powered Ancestral Genetic Risk Assessment & Clinical Decision Support | Generated: {generated_at}",
                    subtitle_style,
                ),
            ],
        ],
        colWidths=[7.3 * inch],
    )
    header_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), NAVY),
                ("LEFTPADDING", (0, 0), (-1, -1), 14),
                ("RIGHTPADDING", (0, 0), (-1, -1), 14),
                ("TOPPADDING", (0, 0), (-1, 0), 12),
                ("BOTTOMPADDING", (0, 1), (-1, 1), 12),
            ]
        )
    )
    story.append(header_table)
    story.append(Spacer(1, 8))

    # Mandatory Educational Prototype Disclaimer Banner
    disclaimer_box = Table(
        [
            [
                Paragraph(
                    "<b>NOTICE:</b> Educational decision-support prototype. Not a diagnostic report. "
                    "All genetic risk calculations, screening options, and family history notes must be "
                    "reviewed and interpreted by a qualified clinician or certified genetic counselor.",
                    disclaimer_style,
                )
            ]
        ],
        colWidths=[7.3 * inch],
    )
    disclaimer_box.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), WARN_BG),
                ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#F59E0B")),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ]
        )
    )
    story.append(disclaimer_box)
    story.append(Spacer(1, 8))

    # 2. Patient & Partner Information
    story.append(Paragraph("1. Patient & Partner Information", section_style))
    clinician_name = doctor.full_name if doctor else "Demo Clinician"
    info_data = [
        ["Patient ID", patient.patient_code, "Reviewing Clinician", clinician_name],
        ["Patient Name", patient.full_name, "Partner Name", patient.partner_name or "Not recorded"],
        ["Age / Gender", f"{patient.age} / {patient.gender}", "Partner Age / Gender", f"{patient.partner_age or 'N/A'} / {patient.partner_gender or 'N/A'}"],
        ["Contact (Synthetic)", patient.contact_phone or "N/A", "Partner History", (patient.partner_medical_history or "None documented")[:80]],
        ["Patient Carrier Status", patient.carrier_status or "Unknown", "Partner Carrier Status", patient.partner_carrier_status or "Unknown"],
    ]
    info_table = Table(info_data, colWidths=[1.45 * inch, 2.2 * inch, 1.55 * inch, 2.1 * inch])
    info_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), LIGHT_BLUE),
                ("BACKGROUND", (2, 0), (2, -1), LIGHT_BLUE),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("GRID", (0, 0), (-1, -1), 0.5, SLATE_BORDER),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("PADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.append(info_table)

    # 3. Family Medical History (3-Generation Summary)
    story.append(Paragraph("2. Three-Generation Family Medical History", section_style))
    story.append(Paragraph(f"<i>Summary:</i> {patient.family_history or 'No summary documented.'}", body_style))
    story.append(Spacer(1, 4))

    if family_members:
        fam_rows = [["Name", "Relationship", "Lineage", "Gen", "Condition", "Genetic Status"]]
        for m in family_members:
            fam_rows.append(
                [
                    m.name,
                    m.relationship_type,
                    m.lineage.title(),
                    str(m.generation),
                    (m.known_condition or "None")[:28],
                    m.genetic_status.replace("_", " ").title(),
                ]
            )
        fam_table = Table(
            fam_rows,
            colWidths=[1.35 * inch, 1.4 * inch, 0.85 * inch, 0.45 * inch, 1.75 * inch, 1.5 * inch],
        )
        fam_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, -1), 8),
                    ("GRID", (0, 0), (-1, -1), 0.4, SLATE_BORDER),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
                    ("PADDING", (0, 0), (-1, -1), 4),
                ]
            )
        )
        story.append(fam_table)
    else:
        story.append(Paragraph("No individual family tree records logged yet.", body_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph(f"<b>Note:</b> {FAMILY_HISTORY_NOTE}", body_style))

    # 4. Genetic Condition Assessed & Parental Genetic Status & Probabilities
    story.append(Paragraph("3. Genetic Condition Assessed & Inheritance Outcome", section_style))
    if assessment:
        assess_rows = [
            ["Condition Assessed", f"{assessment.condition_name} ({assessment.inheritance_pattern})"],
            ["Maternal Genetic Status", f"{assessment.mother_status} (Genotype: {assessment.mother_genotype})"],
            ["Paternal Genetic Status", f"{assessment.father_status} (Genotype: {assessment.father_genotype})"],
            ["Assessment Status", assessment.status],
        ]
        if assessment.affected_probability is not None:
            assess_rows.extend(
                [
                    ["Affected Probability (aa)", f"{assessment.affected_probability:g}% per pregnancy"],
                    ["Unaffected Carrier Probability (Aa)", f"{assessment.carrier_probability:g}% per pregnancy"],
                    [
                        "Unaffected Non-Carrier Probability (AA)",
                        f"{assessment.unaffected_non_carrier_probability:g}% per pregnancy",
                    ],
                ]
            )
        assess_table = Table(assess_rows, colWidths=[2.4 * inch, 4.9 * inch])
        assess_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (0, -1), LIGHT_TEAL),
                    ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                    ("GRID", (0, 0), (-1, -1), 0.5, SLATE_BORDER),
                    ("PADDING", (0, 0), (-1, -1), 5),
                ]
            )
        )
        story.append(assess_table)
        story.append(Spacer(1, 6))
        story.append(Paragraph(f"<b>Outcome Summary:</b> {assessment.result_summary}", body_style))
        story.append(Spacer(1, 4))
        story.append(Paragraph(f"<b>Per-Pregnancy Rule:</b> {PER_PREGNANCY_STATEMENT}", body_style))

        # Punnett Square if present
        try:
            punnett = json.loads(assessment.punnett_json or "[]")
        except json.JSONDecodeError:
            punnett = []
        if punnett and len(punnett) == 2:
            story.append(Paragraph("4. Punnett Square Outcome Summary", section_style))
            p_rows = [
                [
                    "Maternal \\ Paternal",
                    f"Paternal Allele: {punnett[0][0].get('paternal_allele', '')}",
                    f"Paternal Allele: {punnett[0][1].get('paternal_allele', '')}",
                ]
            ]
            for row in punnett:
                m_allele = row[0].get("maternal_allele", "")
                p_rows.append(
                    [
                        f"Maternal Allele: {m_allele}",
                        f"{row[0]['genotype']} — {row[0]['phenotype']} (25%)",
                        f"{row[1]['genotype']} — {row[1]['phenotype']} (25%)",
                    ]
                )
            p_table = Table(p_rows, colWidths=[1.8 * inch, 2.75 * inch, 2.75 * inch])
            p_table.setStyle(
                TableStyle(
                    [
                        ("BACKGROUND", (0, 0), (-1, 0), TEAL),
                        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                        ("BACKGROUND", (0, 1), (0, -1), LIGHT_BLUE),
                        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                        ("FONTNAME", (0, 1), (0, -1), "Helvetica-Bold"),
                        ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                        ("GRID", (0, 0), (-1, -1), 0.5, SLATE_BORDER),
                        ("PADDING", (0, 0), (-1, -1), 6),
                    ]
                )
            )
            story.append(p_table)

        # Missing information
        story.append(Paragraph("5. Missing Genetic Information", section_style))
        missing_text = assessment.missing_information or patient.unknown_genetic_status or "No missing parental genetic status recorded for the assessed condition."
        story.append(Paragraph(missing_text, body_style))

        # Screening options
        try:
            screening_opts = json.loads(assessment.screening_options_json or "[]")
        except json.JSONDecodeError:
            screening_opts = []
        story.append(Paragraph("6. Screening Options for Clinician Review", section_style))
        if screening_opts:
            for opt in screening_opts:
                story.append(Paragraph(f"• {opt}", body_style))
        else:
            story.append(Paragraph("• Consult clinical genetics guidelines for confirmatory partner screening.", body_style))

        # Assumptions & Limitations
        try:
            assumptions = json.loads(assessment.assumptions_limitations_json or "[]")
        except json.JSONDecodeError:
            assumptions = DEFAULT_ASSUMPTIONS_AND_LIMITATIONS
    else:
        story.append(Paragraph("No genetic risk calculation has been saved for this patient yet.", body_style))
        story.append(Paragraph("5. Missing Genetic Information", section_style))
        story.append(Paragraph(patient.unknown_genetic_status or "Assessment pending.", body_style))
        story.append(Paragraph("6. Screening Options for Clinician Review", section_style))
        story.append(Paragraph("• Complete carrier screening for both biological partners before risk modeling.", body_style))
        assumptions = DEFAULT_ASSUMPTIONS_AND_LIMITATIONS

    story.append(Paragraph("7. Important Assumptions & Limitations", section_style))
    for item in assumptions:
        story.append(Paragraph(f"• {item}", body_style))

    # 8. References
    story.append(Paragraph("8. Clinical & Educational References", section_style))
    for ref in CURATED_MEDICAL_REFERENCES:
        story.append(
            Paragraph(
                f"• <b>[{ref['id']}]</b> {ref['title']} — {ref['source']} ({ref['year']})",
                body_style,
            )
        )

    story.append(Spacer(1, 10))
    story.append(
        Paragraph(
            "<b>Final Prototype Notice:</b> Educational decision-support prototype. Not a diagnostic report.",
            disclaimer_style,
        )
    )

    doc.build(story)
    return buffer.getvalue()
