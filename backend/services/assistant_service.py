"""Modular Clinical AI Assistant service (MVP demonstration stub + future RAG/LLM interface).

Designed so an external LLM (e.g., Gemini API) + ChromaDB vector store can be
plugged into `BaseClinicalAssistant` without changing the FastAPI endpoint contract.
"""

from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional

from models.assessment import Assessment
from models.family_member import FamilyMember
from models.patient import Patient


CURATED_MEDICAL_REFERENCES: List[Dict[str, str]] = [
    {
        "id": "REF-ACOG-691",
        "title": "Carrier Screening for Genetic Conditions (Committee Opinion No. 691)",
        "source": "American College of Obstetricians and Gynecologists (ACOG)",
        "year": "2017 (Reaffirmed 2023)",
        "summary": (
            "Recommends offering carrier screening for conditions including cystic fibrosis and "
            "hemoglobinopathies, emphasizing pre-test counseling, partner testing, and residual risk."
        ),
        "url": "https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2017/03/carrier-screening-for-genetic-conditions",
    },
    {
        "id": "REF-ACMG-2021",
        "title": "Screening for Autosomal Recessive and X-Linked Conditions During Pregnancy and Preconception",
        "source": "American College of Medical Genetics and Genomics (ACMG)",
        "year": "2021",
        "summary": (
            "Establishes tiered carrier screening guidance and highlights that family history alone "
            "does not replace molecular carrier screening for autosomal recessive conditions."
        ),
        "url": "https://www.gimjournal.org/article/S1098-3600(21)05079-4/fulltext",
    },
    {
        "id": "REF-GENEREVIEWS-HBB",
        "title": "Beta-Thalassemia & Sickle Cell Disease — GeneReviews Clinical Summaries",
        "source": "NCBI GeneReviews / NIH",
        "year": "2024",
        "summary": (
            "Details HBB autosomal recessive inheritance (25% affected, 50% carrier, 25% non-carrier "
            "per pregnancy when both parents are heterozygous carriers) and CBC/HPLC/molecular workup."
        ),
        "url": "https://www.ncbi.nlm.nih.gov/books/NBK1426/",
    },
    {
        "id": "REF-GENEREVIEWS-CFTR",
        "title": "Cystic Fibrosis — GeneReviews Clinical Summary",
        "source": "NCBI GeneReviews / NIH",
        "year": "2024",
        "summary": (
            "Describes CFTR autosomal recessive transmission, variant panel limitations, and "
            "residual carrier risk interpretation."
        ),
        "url": "https://www.ncbi.nlm.nih.gov/books/NBK1250/",
    },
]


class BaseClinicalAssistant(ABC):
    """Abstract interface for future ChromaDB + LLM RAG clinical assistants."""

    @abstractmethod
    def answer_question(
        self,
        question: str,
        patient: Optional[Patient],
        family_members: List[FamilyMember],
        latest_assessment: Optional[Assessment],
    ) -> Dict[str, Any]:
        """Return a structured, citation-backed clinical decision-support answer."""


class DemoReferenceAssistant(BaseClinicalAssistant):
    """Deterministic, reference-grounded MVP demonstration assistant (no external LLM calls)."""

    def answer_question(
        self,
        question: str,
        patient: Optional[Patient],
        family_members: List[FamilyMember],
        latest_assessment: Optional[Assessment],
    ) -> Dict[str, Any]:
        q_lower = question.lower()
        context_label = (
            f"{patient.full_name} ({patient.patient_code}) & Partner {patient.partner_name or 'N/A'}"
            if patient
            else "General Clinical Reference Mode (No Patient Selected)"
        )

        unknown_members = [m for m in family_members if m.genetic_status == "unknown"]
        citations = [CURATED_MEDICAL_REFERENCES[0], CURATED_MEDICAL_REFERENCES[1]]

        if "missing" in q_lower or "incomplete" in q_lower or "gap" in q_lower:
            missing_lines: List[str] = []
            if patient:
                if (patient.carrier_status or "").lower() == "unknown":
                    missing_lines.append(f"- Patient ({patient.full_name}) confirmed carrier/genetic test status is Unknown.")
                if (patient.partner_carrier_status or "").lower() == "unknown":
                    missing_lines.append(
                        f"- Partner ({patient.partner_name or 'Partner'}) confirmed carrier/genetic test status is Unknown."
                    )
                if patient.unknown_genetic_status:
                    missing_lines.append(f"- Documented unknown status note: {patient.unknown_genetic_status}")
                if unknown_members:
                    names = ", ".join(f"{m.name} ({m.relationship_type})" for m in unknown_members[:5])
                    missing_lines.append(f"- Family tree members with Unknown status ({len(unknown_members)}): {names}.")
                if latest_assessment and latest_assessment.missing_information:
                    missing_lines.append(f"- Latest assessment flag: {latest_assessment.missing_information}")

            if not missing_lines:
                missing_lines.append(
                    "- Core parental carrier statuses are recorded for the primary condition, though "
                    "expanded multi-condition carrier panels or extended relatives may still have unknown status."
                )

            answer = (
                "### Missing Genetic Information Review (Demonstration Reference Output)\n\n"
                + "\n".join(missing_lines)
                + "\n\n**Important Clinical Principle:** Family history alone cannot be used to infer or "
                "confirm carrier status. If either biological parent has an `Unknown` status, numeric "
                "Mendelian probabilities must not be calculated until confirmatory laboratory testing is completed."
            )
            citations = [CURATED_MEDICAL_REFERENCES[1], CURATED_MEDICAL_REFERENCES[0]]

        elif "difference" in q_lower or "carrier" in q_lower and "affected" in q_lower:
            answer = (
                "### Carrier vs. Affected Status (Autosomal Recessive Conditions)\n\n"
                "- **Unaffected Carrier (Heterozygous, `Aa`):** Carries one pathogenic variant and one typical "
                "allele. Carriers generally do not manifest the autosomal recessive disease itself (though mild "
                "hematologic findings like microcytosis can occur in beta-thalassemia trait), but can pass "
                "the variant to offspring.\n"
                "- **Affected (Homozygous or Compound Heterozygous, `aa`):** Carries two pathogenic variants "
                "(one inherited from each biological parent) and typically exhibits clinical manifestations of the condition.\n"
                "- **Unaffected Non-Carrier (`AA`):** Carries two typical alleles and does not transmit the pathogenic variant.\n\n"
                "Confirmation requires validated laboratory testing rather than family history inference."
            )
            citations = [CURATED_MEDICAL_REFERENCES[2], CURATED_MEDICAL_REFERENCES[3]]

        elif "screen" in q_lower or "test" in q_lower or "option" in q_lower:
            cond = (
                latest_assessment.condition_name
                if latest_assessment
                else (patient.primary_condition_interest.replace("_", " ").title() if patient else "Autosomal Recessive Conditions")
            )
            answer = (
                f"### Relevant Pre-Conception Screening Options ({cond})\n\n"
                "For clinician review (subject to patient history and clinical judgment):\n"
                "1. **Targeted Carrier Screening / Sequencing:** Confirm both biological partners' status "
                "for the condition of concern (e.g., CBC + Hemoglobin HPLC/electrophoresis + *HBB* genotyping "
                "for hemoglobinopathies; pan-ethnic or expanded *CFTR* panel for cystic fibrosis).\n"
                "2. **Partner Cascade Testing:** If one partner is an identified carrier, prioritize testing the "
                "other partner before estimating reproductive risk.\n"
                "3. **Pre-Conception Genetic Counseling:** Discuss residual risk, reproductive options, and "
                "distinguish pre-conception carrier screening from prenatal diagnostic testing."
            )
            citations = [CURATED_MEDICAL_REFERENCES[0], CURATED_MEDICAL_REFERENCES[2], CURATED_MEDICAL_REFERENCES[3]]

        else:
            # Default: explain possible inheritance risk grounded in actual patient assessment
            if latest_assessment and latest_assessment.affected_probability is not None:
                answer = (
                    f"### Inheritance Risk Explanation — {latest_assessment.condition_name}\n\n"
                    f"**Recorded Parental Genotypes:** Mother `{latest_assessment.mother_genotype}`, "
                    f"Father `{latest_assessment.father_genotype}` ({latest_assessment.inheritance_pattern}).\n\n"
                    f"- **Affected (`aa`):** {latest_assessment.affected_probability:g}% per pregnancy\n"
                    f"- **Unaffected Carrier (`Aa`):** {latest_assessment.carrier_probability:g}% per pregnancy\n"
                    f"- **Unaffected Non-Carrier (`AA`):** {latest_assessment.unaffected_non_carrier_probability:g}% per pregnancy\n\n"
                    "**Key Counseling Points:**\n"
                    "- These probabilities apply **independently to each pregnancy** under a single-gene Mendelian model.\n"
                    "- These values come directly from the deterministic Python inheritance engine, not generative AI."
                )
            elif latest_assessment:
                answer = (
                    f"### Inheritance Risk Status — {latest_assessment.condition_name}\n\n"
                    f"Current status is **{latest_assessment.status}** because required parental genetic "
                    f"information is incomplete:\n- {latest_assessment.missing_information or 'Parental testing pending.'}\n\n"
                    "No numeric probabilities are displayed until both biological parents have confirmed test results."
                )
            else:
                answer = (
                    "### Inheritance Risk Overview (Demonstration Mode)\n\n"
                    "Select a patient with a completed genetic risk calculation to review condition-specific "
                    "Mendelian probabilities. In autosomal recessive inheritance, when both biological parents "
                    "are confirmed heterozygous carriers (`Aa` × `Aa`), each pregnancy independently has a "
                    "25% probability of being affected (`aa`), 50% probability of being a carrier (`Aa`), and "
                    "25% probability of being an unaffected non-carrier (`AA`)."
                )
            citations = [CURATED_MEDICAL_REFERENCES[2], CURATED_MEDICAL_REFERENCES[1]]

        return {
            "answer": answer,
            "patient_context_used": context_label,
            "citations": citations,
            "is_demo_mode": True,
            "llm_connected": False,
            "rag_backend": "curated_reference_stub (ChromaDB + LLM integration planned)",
            "clinical_notice": (
                "DEMONSTRATION ASSISTANT: No external LLM or live ChromaDB vector search is connected in "
                "this MVP. Responses are deterministic summaries grounded in curated medical references "
                "and the Python inheritance engine. Not a substitute for clinical judgment."
            ),
        }
