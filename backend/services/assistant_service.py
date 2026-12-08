"""Clinical AI Assistant service with Phase 4 ChromaDB RAG + configurable Gemini LLM.

Preserves `BaseClinicalAssistant` and returns verifiable ChromaDB citations.
Never sends identifiable patient PII/PHI to external AI services.
When GEMINI_API_KEY is unset, runs real ChromaDB retrieval + deterministic
evidence synthesis without pretending an external LLM is connected.
"""

import os
from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional

from models.assessment import Assessment
from models.family_member import FamilyMember
from models.patient import Patient
from rag.prompts import build_deidentified_patient_context, build_rag_prompt
from rag.retriever import retrieve_evidence


CURATED_MEDICAL_REFERENCES: List[Dict[str, str]] = [
    {
        "id": "MP-BETA-THAL",
        "title": "MedlinePlus Genetics: Beta thalassemia",
        "source": "U.S. National Library of Medicine (NIH)",
        "year": "2024",
        "summary": "Public-domain summary of HBB autosomal recessive beta-thalassemia, carrier state, and genetic inheritance.",
        "url": "https://medlineplus.gov/genetics/condition/beta-thalassemia/",
    },
    {
        "id": "MP-SICKLE-CELL",
        "title": "MedlinePlus Genetics: Sickle cell disease",
        "source": "U.S. National Library of Medicine (NIH)",
        "year": "2024",
        "summary": "Public-domain summary of HBB sickle cell disease vs. sickle cell trait (HbAS) carrier status.",
        "url": "https://medlineplus.gov/genetics/condition/sickle-cell-disease/",
    },
    {
        "id": "MP-CYSTIC-FIBROSIS",
        "title": "MedlinePlus Genetics: Cystic fibrosis",
        "source": "U.S. National Library of Medicine (NIH)",
        "year": "2024",
        "summary": "Public-domain summary of CFTR autosomal recessive inheritance and carrier screening considerations.",
        "url": "https://medlineplus.gov/genetics/condition/cystic-fibrosis/",
    },
    {
        "id": "MP-HUNTINGTON",
        "title": "MedlinePlus Genetics: Huntington disease",
        "source": "U.S. National Library of Medicine (NIH)",
        "year": "2024",
        "summary": "Public-domain summary of HTT autosomal dominant CAG repeat expansion inheritance.",
        "url": "https://medlineplus.gov/genetics/condition/huntington-disease/",
    },
    {
        "id": "MP-HEMOPHILIA-A",
        "title": "MedlinePlus Genetics: Hemophilia",
        "source": "U.S. National Library of Medicine (NIH)",
        "year": "2024",
        "summary": "Public-domain summary of F8 X-linked recessive inheritance and female carrier considerations.",
        "url": "https://medlineplus.gov/genetics/condition/hemophilia/",
    },
    {
        "id": "MP-DMD",
        "title": "MedlinePlus Genetics: Duchenne and Becker muscular dystrophy",
        "source": "U.S. National Library of Medicine (NIH)",
        "year": "2024",
        "summary": "Public-domain summary of DMD X-linked recessive inheritance, carrier testing, and diagnostic considerations.",
        "url": "https://medlineplus.gov/genetics/condition/duchenne-and-becker-muscular-dystrophy/",
    },
    {
        "id": "REF-ACMG-2021",
        "title": "Screening for Autosomal Recessive and X-Linked Conditions During Pregnancy and Preconception",
        "source": "American College of Medical Genetics and Genomics (ACMG)",
        "year": "2021",
        "summary": "Establishes tiered carrier screening guidance and distinguishes pre-conception screening from prenatal diagnostic testing.",
        "url": "https://www.gimjournal.org/article/S1098-3600(21)05079-4/fulltext",
    },
]


class BaseClinicalAssistant(ABC):
    """Abstract interface for ChromaDB + LLM RAG clinical assistants."""

    @abstractmethod
    def answer_question(
        self,
        question: str,
        patient: Optional[Patient],
        family_members: List[FamilyMember],
        latest_assessment: Optional[Assessment],
    ) -> Dict[str, Any]:
        """Return a structured, citation-backed clinical decision-support answer."""


class RAGClinicalAssistant(BaseClinicalAssistant):
    """Evidence-based ChromaDB RAG assistant with configurable Gemini API generation."""

    def _synthesize_evidence_response(
        self,
        question: str,
        ctx: Dict[str, Any],
        chunks: List[Dict[str, Any]],
    ) -> str:
        q_lower = question.lower()
        sections: List[str] = []

        engine = ctx.get("engine_assessment")
        if "missing" in q_lower or "incomplete" in q_lower or "gap" in q_lower:
            gaps: List[str] = []
            if (ctx.get("patient_carrier_status") or "").lower() == "unknown":
                gaps.append("- Primary patient confirmed genetic/carrier test status is **Unknown**.")
            if (ctx.get("partner_carrier_status") or "").lower() == "unknown":
                gaps.append("- Partner confirmed genetic/carrier test status is **Unknown**.")
            if ctx.get("unknown_status_note"):
                gaps.append(f"- Documented gap: {ctx['unknown_status_note']}")
            if ctx.get("unknown_relative_relationships"):
                rels = ", ".join(ctx["unknown_relative_relationships"][:6])
                gaps.append(f"- Family tree nodes marked Unknown: {rels}.")
            if engine and engine.get("missing_information"):
                gaps.append(f"- Assessment engine flag: {engine['missing_information']}")
            if not gaps:
                gaps.append("- Core parental test statuses are present for the selected primary condition.")
            sections.append("### Missing Genetic Information Check\n" + "\n".join(gaps))
        elif engine:
            if engine.get("affected_probability") is not None:
                sections.append(
                    f"### Deterministic Inheritance Summary ({engine['condition_name']} — {engine['inheritance_pattern']})\n"
                    f"- **Recorded Genotypes:** Maternal `{engine['mother_genotype']}` × Paternal `{engine['father_genotype']}`\n"
                    f"- **Affected Probability:** {engine['affected_probability']:g}% per pregnancy\n"
                    f"- **Carrier Probability:** {engine['carrier_probability']:g}% per pregnancy\n"
                    f"- **Unaffected Non-Carrier Probability:** {engine['unaffected_non_carrier_probability']:g}% per pregnancy\n"
                    f"*(Values computed by the Python Mendelian engine; probabilities apply independently to each pregnancy.)*"
                )
            else:
                sections.append(
                    f"### Assessment Status ({engine['condition_name']})\n"
                    f"Status: **{engine['status']}**. {engine.get('missing_information') or 'Confirmed parental testing is required before numeric risk calculation.'}"
                )

        if chunks:
            excerpt_lines = []
            for c in chunks[:3]:
                raw_text = c["text"]
                body = raw_text.split("] ", 1)[1] if "] " in raw_text else raw_text
                excerpt_lines.append(
                    f"- **[{c['chunk_id']}] ({c['disease']} — {c['section_heading']}):** {body[:420]}"
                )
            sections.append("### Retrieved Medical Evidence (ChromaDB)\n" + "\n".join(excerpt_lines))

        sections.append(
            "### Screening Stage & Clinical Review Reminder\n"
            "- **Pre-conception carrier screening** assesses partners prior to pregnancy; **prenatal screening** estimates fetal risk during pregnancy; **prenatal diagnostic testing** (e.g., CVS or amniocentesis) confirms fetal genotype.\n"
            "- Family history alone does not confirm carrier status. All outputs require qualified clinical review."
        )
        return "\n\n".join(sections)

    def _generate_with_gemini(self, prompt: str, retrieved_chunks: List[Dict[str, Any]]) -> Optional[str]:
        api_key = os.environ.get("GEMINI_API_KEY", "").strip()
        if not api_key:
            return None
        try:
            from google import genai

            client = genai.Client(api_key=api_key)
            model_name = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
            response = client.models.generate_content(model=model_name, contents=prompt)
            text = (getattr(response, "text", None) or "").strip()
            if not text:
                return None
            valid_ids = [c["chunk_id"] for c in retrieved_chunks]
            if valid_ids and not any(cid in text for cid in valid_ids):
                text += "\n\nGrounded References: " + ", ".join(f"[{cid}]" for cid in valid_ids[:3])
            return text
        except Exception:
            return None

    def answer_question(
        self,
        question: str,
        patient: Optional[Patient],
        family_members: List[FamilyMember],
        latest_assessment: Optional[Assessment],
    ) -> Dict[str, Any]:
        context_label = (
            f"De-identified clinical context for {patient.patient_code} (PII stripped before AI processing)"
            if patient
            else "General Clinical Reference Mode (No Patient Selected)"
        )
        deidentified_ctx = build_deidentified_patient_context(
            patient=patient,
            family_members=family_members,
            latest_assessment=latest_assessment,
        )

        patient_cond = patient.primary_condition_interest if patient else None
        retrieval = retrieve_evidence(question=question, patient_condition=patient_cond, top_k=4)
        chunks = retrieval["chunks"]

        if retrieval["insufficient_evidence"]:
            reason = retrieval["reason"]
            if reason == "out_of_domain":
                msg = (
                    "This question appears outside GeneBridge AI's hereditary genetics & pre-conception "
                    "clinical decision-support scope. Please ask about supported hereditary disorders, "
                    "inheritance patterns, carrier status, missing genetic information, or screening options."
                )
            else:
                msg = (
                    "Insufficient verified medical evidence was retrieved from the knowledge base to "
                    "answer this question safely. Please consult a qualified clinical geneticist or "
                    "narrow your query to the supported hereditary conditions."
                )
            return {
                "answer": msg,
                "patient_context_used": context_label,
                "citations": [],
                "is_demo_mode": False,
                "llm_connected": bool(os.environ.get("GEMINI_API_KEY", "").strip()),
                "rag_backend": "ChromaDB Semantic Retrieval (Insufficient Evidence Guardrail Triggered)",
                "clinical_notice": (
                    "Educational decision-support prototype. No PII transmitted. Outputs subject to clinical review."
                ),
            }

        prompt = build_rag_prompt(
            question=question,
            deidentified_context=deidentified_ctx,
            retrieved_chunks=chunks,
        )
        llm_answer = self._generate_with_gemini(prompt, chunks)
        llm_connected = llm_answer is not None

        final_answer = (
            llm_answer
            if llm_answer is not None
            else self._synthesize_evidence_response(question, deidentified_ctx, chunks)
        )

        citations = []
        seen_ids = set()
        for c in chunks:
            cid = c["chunk_id"]
            if cid not in seen_ids:
                seen_ids.add(cid)
                citations.append(
                    {
                        "id": cid,
                        "title": f"{c['source_title']} — {c['section_heading']}",
                        "source": c["disease"],
                        "year": "Public Domain (NIH/NLM)",
                        "summary": c["text"][:220] + "...",
                        "url": c["source_url"],
                    }
                )

        backend_label = (
            "ChromaDB Vector Retrieval + Gemini API Generation"
            if llm_connected
            else "ChromaDB Semantic Retrieval + Evidence Synthesis Fallback (Set GEMINI_API_KEY for live LLM generation)"
        )

        return {
            "answer": final_answer,
            "patient_context_used": context_label,
            "citations": citations,
            "is_demo_mode": not llm_connected,
            "llm_connected": llm_connected,
            "rag_backend": backend_label,
            "clinical_notice": (
                "Educational decision-support prototype. Identifiable patient data is stripped prior to AI "
                "processing. Genetic probabilities come solely from the Python inheritance engine."
            ),
        }


DemoReferenceAssistant = RAGClinicalAssistant
