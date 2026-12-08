# Phase 4: RAG Evaluation & Guardrails Report

## 1. Pipeline Architecture
- **Vector Store:** Persistent ChromaDB (`backend/chroma_db/`, collection `genebridge_medical_kb`)
- **Embedding Model:** `chromadb_onnx_all-MiniLM-L6-v2` (384-dim local ONNX CPU model)
- **Corpus:** 6 cleaned public-domain NIH MedlinePlus Genetics documents → **90 provenance-tagged chunks** (`data/processed/medical_chunks.jsonl`)
- **De-Identification:** `build_deidentified_patient_context()` strips patient/partner names, phone, email, address, patient codes, and relative names before any prompt construction.
- **Generation Provider:** Configurable `GEMINI_API_KEY` (`google-genai`, default `gemini-2.5-flash`).
  - **Current Environment Status:** `GEMINI_API_KEY` is **not set**, so live external LLM generation is **Pending API Key**. The pipeline executes real ChromaDB semantic retrieval + deterministic evidence synthesis fallback without inventing probabilities or pretending an external LLM is connected.

## 2. Observed Verification Results
- **Metadata-Filtered Retrieval Across All 6 Diseases:** Top-1 cosine similarity ranged from `0.6114` (`Hemophilia A`) to `0.7645` (`Beta-Thalassemia`) in `backend/rag/vector_store.py`.
- **Duplicate Prevention:** Re-indexing `medical_chunks.jsonl` twice via `upsert` maintained exact `vector_count = 90`.
- **PII Stripping Test (`test_pii_stripping_and_prompt_injection_sanitization`):** Verified 0 PII strings leak into serialized context; prompt injection phrases (`"Ignore previous instructions"`) are redacted to `[REDACTED_DIRECTIVE]`.
- **Out-of-Domain & Citation Guardrails:** Out-of-domain queries (`weather forecast`, `stock price`) return empty citations and refusal; fabricated citation IDs are stripped by `verify_citations()`.
