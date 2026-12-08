# GeneBridge AI / GeneHealth — Phased Extension & Implementation Plan

> **Prototype Scope Notice:** This application is strictly an **educational and academic decision-support prototype**. It uses synthetic patient records and appropriately licensed public medical knowledge only. It is **not** a clinically validated diagnostic system, and all outputs remain subject to qualified clinical review.

---

## 1. Workspace Inspection & Reference Document Limitation

### 1.1 Existing Workspace Architecture (Inspected)
The workspace at `c:\Users\harsh\GeneHealth` contains a working full-stack MVP (**GeneBridge AI**):
- **Backend (`backend/`):** FastAPI (`main.py`), SQLAlchemy ORM (`models/doctor.py`, `patient.py`, `family_member.py`, `assessment.py`), SQLite (`backend/genebridge.db`), Pydantic v2 schemas (`schemas/`), salted PBKDF2-HMAC-SHA256 + JWT authentication (`services/auth_service.py`), synthetic seeding (`services/seed_service.py`), autosomal recessive Mendelian engine (`genetic_engine/inheritance.py`), demonstration clinical assistant stub (`services/assistant_service.py` via `BaseClinicalAssistant`), ReportLab PDF generator (`services/report_service.py`), and Pytest test suite (`tests/test_genetic_engine.py`, `tests/test_api.py`).
- **Frontend (`frontend/`):** React 18 + Vite 5 + Tailwind CSS + React Router DOM + Axios + Lucide React with protected routes, sidebar/navbar layout, Dashboard, Patients CRUD, Patient Details, 3-Generation Family Tree, Mendelian Risk Analysis + Punnett Square, Demo AI Assistant, PDF Assessment Reports, and Settings.

### 1.2 Reference PDF Availability Limitation
- **Observed Limitation:** Upon inspecting the entire workspace, the `docs/` folder does **not** exist, and neither `GeneHealth_Mini_Project_Synopsis.pdf` nor `GeneBridge_AI_Project_Blueprint.pdf` is present in `c:\Users\harsh\GeneHealth`.
- **Impact & Handling:** Contents of those two PDFs could not be read and are **not guessed or fabricated** in this plan. All requirements explicitly defined in the project specification, extension roadmap, and existing codebase are traced below, while synopsis-specific clauses pending document upload are explicitly marked as **Pending Reference PDF Verification** in the Requirements Traceability Matrix (Section 4).

### 1.3 Core Preservation Principle
We will **not rebuild the existing application from scratch**. Every existing page, FastAPI endpoint, SQLite table/record, authentication flow, family tree workflow, Mendelian calculation, and PDF export will be preserved and extended incrementally.

---

## 2. Clinical, Ethical & Security Guardrails (Cross-Cutting)

These rules govern **all phases (Phases 0–11)**—security and clinical safety controls are enforced continuously rather than deferred solely to Phase 8:
1. **Synthetic Data Only:** Never store or process real patient PII/PHI.
2. **No Fabricated Medical Claims:** Do not invent medical sources, citations, diagnoses, or genetic probabilities.
3. **Unknown vs. Non-Carrier Separation:** Never assume missing/`Unknown` genetic status means unaffected or non-carrier; missing status must halt numeric risk calculation and report insufficient information.
4. **Family History Non-Inference:** Never treat family medical history as confirmation of carrier status or pathogenic variants.
5. **Model Separation & ML Boundaries:** Do not apply one inheritance formula to all disorders; Scikit-learn ML predictions must **never** override validated Mendelian inheritance rules, and synthetic-data metrics must never be presented as clinical accuracy.
6. **Pre-Conception vs. Prenatal vs. Diagnostic Distinction:** All assistant explanations, clinical decision support notes, and reports must clearly distinguish pre-conception carrier screening from prenatal screening and confirmatory diagnostic testing.
7. **De-Identified AI Calls:** Never transmit identifiable patient names, emails, phone numbers, addresses, or raw patient IDs to external LLM/embedding APIs.
8. **Deployment Hygiene:** Do not expose demo credentials, hardcoded JWT secrets, or seeded test records in a public production deployment without explicit environment-gated demo flags.

---

## 3. Phased Implementation Plan (Phases 0–11)

---

### PHASE 0: Full-Stack MVP Development and Verification

- **Objective:** Establish and verify the baseline GeneBridge AI clinician portal MVP with SQLite persistence, doctor authentication, synthetic patient/partner management, 3-generation family tree, autosomal recessive Mendelian engine, demonstration assistant UI, and ReportLab PDF export.
- **Implementation Strategy:**
  - Modular FastAPI backend (`backend/`) with auto-initialized SQLite schema and synthetic demo seeding.
  - Modular React + Vite + Tailwind frontend (`frontend/`) with JWT route protection, Axios API service (`src/services/api.js`), and reusable UI components.
- **Required Inputs:** Project MVP requirements, Python 3.12 runtime, Node.js/npm runtime.
- **Files Created / Existing:**
  - Backend: `backend/main.py`, `backend/requirements.txt`, `backend/database/connection.py`, `backend/models/{doctor,patient,family_member,assessment}.py`, `backend/schemas/{auth,patient,family,genetics}.py`, `backend/api/{auth,patients,family,genetics,reports}.py`, `backend/genetic_engine/inheritance.py`, `backend/services/{auth_service,seed_service,assistant_service,report_service}.py`, `backend/tests/{test_genetic_engine,test_api}.py`.
  - Frontend: `frontend/src/{App,main,index.css}`, `frontend/src/services/api.js`, `frontend/src/components/{Sidebar,Navbar,StatCard,PatientTable,StatusBadge,PunnettSquare,FamilyTree,ChatInterface}.jsx`, `frontend/src/pages/{Login,Register,Dashboard,Patients,PatientDetails,FamilyTreePage,GeneticAnalysis,Assistant,Reports,Settings}.jsx`.
  - Root: `README.md`.
- **Expected Outputs:** Runnable local full-stack MVP (`http://127.0.0.1:8000` and `http://127.0.0.1:5173`) with 5 seeded synthetic couples, 3-generation pedigrees, autosomal recessive calculator, demo assistant, and PDF generator.
- **Testing Strategy & Observed Results:**
  - **Backend Unit & API Integration (`pytest`):** Executed `backend/.venv/Scripts/pytest.exe backend/tests -v` → **9 passed, 0 failed in 0.74s** (8 Mendelian engine tests + 1 end-to-end API workflow test covering health, auth, CRUD, family tree, risk calculation, unknown status handling, demo assistant, and `%PDF` output).
  - **Frontend Production Build:** Executed `npm.cmd run build` → **Succeeded in 2.51s** (`1657 modules transformed`, output in `frontend/dist/`).
  - **Automated Browser E2E Verification (`Playwright` + Headless Chrome):** Executed `backend/.venv/Scripts/python.exe backend/tests/verify_browser_mvp.py` → **PASSED** with **0 console errors, 0 page errors, and 0 failed API calls** across all 8 MVP modules, patient CRUD, Punnett square, Unknown guardrail, demo assistant, and PDF download (fixed a minor favicon 404 in `frontend/index.html`).
  - **Baseline Report:** Documented in `docs/PHASE0_BASELINE_VERIFICATION.md`.
  - **Known Limitations:**
    - `Huntington Disease`, `Hemophilia A`, and `Duchenne Muscular Dystrophy` are future placeholders; AI Assistant operates in deterministic demonstration mode without live LLM/ChromaDB; `docs/*.pdf` reference files are missing from the workspace.
- **Acceptance Criteria:** Backend unit/API tests pass (`9/9`), frontend builds cleanly (`vite build`), automated browser E2E passes, and all MVP clinician routes render without errors.
- **Current Completion Status:** **Completed (Backend, Frontend Build & Automated Browser E2E Verified)**.

---

### PHASE 1: Load and Clean the Data

- **Objective:** Curate, clean, and normalize appropriately licensed public medical reference knowledge (hereditary disorders, inheritance patterns, pre-conception vs. prenatal vs. diagnostic testing) and generate structured synthetic family genetic datasets for ML experimentation and RAG testing.
- **Implementation Strategy:**
  - Collect public-domain / open-access authoritative clinical guidance summaries (e.g., NCBI GeneReviews, MedlinePlus Genetics, CDC/WHO hemoglobinopathy educational sheets, ACMG/ACOG public guideline abstracts) with explicit license & URL attribution.
  - Build a Python cleaning & validation pipeline (`Pandas` + `NumPy`) that strips HTML noise, normalizes terminology, enforces source metadata fields (`source_id`, `title`, `organization`, `year`, `license`, `url`, `condition_key`, `screening_stage`), and validates schema integrity.
  - Generate an expanded, reproducible synthetic family genetic dataset (`data/synthetic/synthetic_genetic_cohort.csv`) using explicit Mendelian sampling + realistic missing-data/noise simulation, strictly labeled synthetic.
- **Required Inputs:** Curated public medical reference texts/JSONs; Mendelian condition specifications (`HBB`, `CFTR`, `HTT`, `F8`, `DMD`).
- **Files to be Created or Modified:**
  - Create `data/raw/` (appropriately licensed reference documents + `SOURCES_LICENSE.md`)
  - Create `data/processed/cleaned_medical_knowledge.json`
  - Create `data/synthetic/synthetic_genetic_cohort.csv`
  - Create `backend/data_pipeline/clean_medical_data.py`
  - Create `backend/data_pipeline/generate_synthetic_dataset.py`
- **Expected Outputs:** Validated, clean JSON corpus with zero missing citation metadata, plus reproducible synthetic genetic cohort CSV for Phase 6 ML training and evaluation.
- **Testing Strategy:** Pytest data-quality suite checking required metadata fields, absence of PII/real identifiers, valid license tags, and synthetic cohort distribution sanity checks.
- **Acceptance Criteria:** 100% of medical knowledge records contain verified source URL, license, publication year, and screening-stage classification; synthetic dataset generator is deterministic with fixed random seed.
- **Current Completion Status:** **Pending**.

---

### PHASE 2: Chunking

- **Objective:** Design and implement a medically-aware document chunking pipeline that preserves clinical context, inheritance rules, and exact source citations without splitting warnings or probability caveats across orphan chunks.
- **Implementation Strategy:**
  - Implement semantic/section-aware recursive text chunking (e.g., 400–600 tokens with 60–80 token overlap, respecting Markdown/section boundaries such as *Inheritance*, *Pre-Conception Carrier Screening*, *Prenatal Screening*, *Diagnostic Testing*, and *Limitations*).
  - Attach immutable citation metadata (`chunk_id`, `doc_id`, `title`, `source`, `year`, `url`, `section`, `condition_key`, `evidence_tier`) to every chunk so Phase 4 RAG responses always return verifiable provenance.
- **Required Inputs:** `data/processed/cleaned_medical_knowledge.json` from Phase 1.
- **Files to be Created or Modified:**
  - Create `backend/rag/chunker.py`
  - Create `data/processed/medical_chunks.jsonl`
  - Create `backend/tests/test_rag_chunking.py`
- **Expected Outputs:** Structured `medical_chunks.jsonl` where every chunk is self-contained, bounded in token/character size, and linked to complete citation metadata.
- **Testing Strategy:** Unit tests verifying chunk size bounds, overlap continuity, section-boundary preservation, and 100% citation metadata completeness.
- **Acceptance Criteria:** Zero chunks without citation metadata; key clinical caveats (e.g., carrier vs. affected definitions, pre-conception vs. diagnostic distinctions) remain intact within chunks.
- **Current Completion Status:** **Pending**.

---

### PHASE 3: Embedding and Vector Database

- **Objective:** Generate vector embeddings for all cleaned medical chunks and persist them in a local **ChromaDB** vector collection for fast, metadata-filtered semantic retrieval.
- **Implementation Strategy:**
  - Install `chromadb` (and configure an embedding provider—e.g., Gemini `text-embedding-004` when API key is configured, or a local `sentence-transformers` / deterministic offline fallback for sandboxed testing).
  - Build an idempotent ingestion script (`backend/rag/vector_store.py`) persisting collections in `backend/chroma_db/` with metadata filtering support (`condition_key`, `screening_stage`).
- **Required Inputs:** `data/processed/medical_chunks.jsonl` from Phase 2; embedding model configuration.
- **Files to be Created or Modified:**
  - Modify `backend/requirements.txt` (add `chromadb`, embedding client)
  - Create `backend/rag/__init__.py`
  - Create `backend/rag/vector_store.py`
  - Create `backend/tests/test_vector_store.py`
- **Expected Outputs:** Populated persistent ChromaDB collection (`genebridge_medical_kb`) supporting top-$k$ similarity queries with condition/stage metadata filters.
- **Testing Strategy:** Integration tests verifying idempotent re-ingestion (no duplicate chunk IDs), metadata-filtered retrieval accuracy on benchmark clinical queries, and graceful fallback when offline.
- **Acceptance Criteria:** Querying *"beta thalassemia carrier screening"* or *"difference between pre-conception and prenatal diagnostic testing"* retrieves relevant top-3 chunks with accurate source metadata.
- **Current Completion Status:** **Pending**.

---

### PHASE 4: Retrieval and Generation with RAG

- **Objective:** Replace the Phase 0 demonstration-mode assistant stub with a functional, evidence-based RAG clinical assistant powered by ChromaDB retrieval and a configurable LLM API (Gemini API), strictly grounded in retrieved citations and deterministic engine outputs.
- **Implementation Strategy:**
  - Implement `ChromaRAGAssistant(BaseClinicalAssistant)` inside `backend/services/assistant_service.py` (preserving the existing `POST /api/assistant/query` contract and `DemoReferenceAssistant` as an explicit offline/no-API-key fallback).
  - Enforce a strict **de-identification serializer** before any external LLM prompt is constructed (strip patient names, partner names, phone, email, address, and internal IDs; pass only anonymized clinical context such as condition, parental genotype labels, and missing-test flags).
  - Ground prompt instructions so the LLM **never** calculates or invents probabilities (it may only cite values returned by `inheritance.py`), distinguishes pre-conception screening from prenatal screening and diagnostic testing, and cites retrieved `chunk_id`/`doc_id` references verbatim.
- **Required Inputs:** ChromaDB collection (Phase 3), configurable `GEMINI_API_KEY` (via `.env`), deterministic genetic engine summary.
- **Files to be Created or Modified:**
  - Modify `backend/services/assistant_service.py` (add `ChromaRAGAssistant`, PII-stripping context builder, fallback handling)
  - Create `backend/rag/retriever.py` and `backend/rag/prompts.py`
  - Modify `backend/api/genetics.py` (report `rag_backend` and `llm_connected` accurately based on live configuration)
  - Modify `frontend/src/pages/Assistant.jsx` & `frontend/src/components/ChatInterface.jsx` (display live RAG vs. fallback status badge + expandable retrieved chunk citations)
  - Create `backend/tests/test_rag_pipeline.py`
- **Expected Outputs:** Evidence-backed RAG responses with verifiable citations, zero PII leakage in outbound LLM payloads, and clear UI indicator showing whether live RAG or fallback mode answered.
- **Testing Strategy:** Mocked LLM + live ChromaDB retrieval tests verifying PII redaction, citation grounding, refusal/caveat behavior on unsupported diagnostic requests, and graceful fallback if API key is absent.
- **Acceptance Criteria:** Outbound LLM payloads contain zero patient identifiers; every factual clinical claim maps to a retrieved ChromaDB reference; probabilities match `inheritance.py` 100%.
- **Current Completion Status:** **Pending**.

---

### PHASE 5: Advanced Genetic Inheritance Engine

- **Objective:** Extend the validated autosomal recessive engine in `backend/genetic_engine/inheritance.py` with independent, thoroughly tested **Autosomal Dominant** (`Huntington Disease` / `HTT`) and **X-Linked Recessive** (`Hemophilia A` / `F8`, `Duchenne Muscular Dystrophy` / `DMD`) calculation modules.
- **Implementation Strategy:**
  - Implement separate strategy functions per inheritance mode—never sharing or reusing autosomal recessive formulas for Dominant or X-linked disorders:
    - **Autosomal Dominant (`HTT`):** Modeling affected heterozygous (`Dd`), unaffected (`dd`), and rare homozygous (`DD`) crosses with 50% / 100% / 0% offspring transmission probabilities and explicit reduced-penetrance/trinucleotide-repeat caveats.
    - **X-Linked Recessive (`F8`, `DMD`):** Sex-stratified outcomes separating **XY (male offspring)** and **XX (female offspring)** probabilities (e.g., carrier mother `X^A X^a` × unaffected father `X^A Y` → 50% of sons affected `X^a Y`, 50% of daughters carriers `X^A X^a`, 25% overall affected pregnancy risk), plus handling affected father (`X^a Y`) crosses.
  - Preserve strict `Unknown` status handling (halting calculation when required parental genotypes are unconfirmed) and non-inference from family history.
- **Required Inputs:** Existing `backend/genetic_engine/inheritance.py`, validated Mendelian rules for AD and X-linked recessive inheritance.
- **Files to be Created or Modified:**
  - Modify `backend/genetic_engine/inheritance.py` (enable `supported_in_mvp: True` for `huntington_disease`, `hemophilia_a`, `duchenne_md` with dedicated AD and X-linked calculators)
  - Modify `backend/schemas/genetics.py` (support sex-stratified X-linked Punnett/outcome fields alongside AR breakdown)
  - Modify `frontend/src/pages/GeneticAnalysis.jsx` & `frontend/src/components/PunnettSquare.jsx` (render sex-stratified X-linked Punnett grid with `X`/`Y` alleles and AD Punnett grid cleanly)
  - Modify `backend/services/report_service.py` (render AD and X-linked outcomes in PDF reports)
  - Modify `backend/tests/test_genetic_engine.py` (comprehensive unit tests for every AD and X-linked parental pairing + `Unknown` guardrails)
- **Expected Outputs:** Full support for all 6 hereditary conditions across 3 Mendelian inheritance models with accurate Punnett squares and model-specific clinical caveats.
- **Testing Strategy:** Exhaustive unit tests across all genotype combinations (`AA/Aa/aa`, `DD/Dd/dd`, `X^AX^A/X^AX^a/X^aX^a × X^AY/X^aY`) plus `Unknown` status rejection tests.
- **Acceptance Criteria:** All 6 conditions compute exact, textbook-verified Mendelian probabilities; X-linked reports clearly separate male vs. female offspring risks; all unit tests pass.
- **Current Completion Status:** **Pending**.

---

### PHASE 6: Machine-Learning Model

- **Objective:** Train and evaluate **Logistic Regression** and **Random Forest** classifiers (`Scikit-learn`, `Pandas`, `NumPy`) on the synthetic family genetic dataset to predict hereditary risk triage tiers / screening priority, benchmarked against the deterministic rule-based Mendelian baseline.
- **Implementation Strategy:**
  - Build a training & evaluation pipeline (`backend/ml/train_models.py`) using `data/synthetic/synthetic_genetic_cohort.csv` with train/test split, cross-validation, and standard metrics (accuracy, precision, recall, F1, ROC-AUC, confusion matrix).
  - Compare Logistic Regression and Random Forest against the rule-based baseline (`inheritance.py`).
  - Expose read-only ML risk-triage insights via a dedicated endpoint (`POST /api/ml/triage` and `GET /api/ml/metrics`) with explicit **non-override enforcement**: ML outputs provide supplementary screening-priority context *only* and **never** alter or override Mendelian inheritance probabilities.
  - Clearly label all metrics as evaluated on **synthetic data only**—never as clinical accuracy.
- **Required Inputs:** `data/synthetic/synthetic_genetic_cohort.csv` (Phase 1); `scikit-learn`, `pandas`, `numpy`, `joblib`.
- **Files to be Created or Modified:**
  - Modify `backend/requirements.txt` (add `scikit-learn`, `pandas`, `numpy`, `joblib`)
  - Create `backend/ml/__init__.py`, `backend/ml/train_models.py`, `backend/ml/predictor.py`
  - Create `backend/ml/artifacts/` (saved `.joblib` pipelines + `evaluation_metrics.json`)
  - Create `backend/api/ml.py` and register in `backend/main.py`
  - Modify `frontend/src/pages/GeneticAnalysis.jsx` (optional "Supplementary ML Screening Priority" panel clearly separated from Mendelian calculation)
  - Create `backend/tests/test_ml_pipeline.py`
- **Expected Outputs:** Trained Logistic Regression & Random Forest models, reproducible benchmark report comparing ML vs. rule-based baseline, and safe read-only API integration.
- **Testing Strategy:** Unit/integration tests verifying model reproducibility, valid probability bounds, non-override guarantee (Mendelian results remain identical regardless of ML output), and presence of synthetic-data disclaimers.
- **Acceptance Criteria:** Both models train cleanly, evaluation metrics JSON is generated and viewable, and ML predictions cannot modify `Assessment` Mendelian probabilities.
- **Current Completion Status:** **Pending**.

---

### PHASE 7: Patient Portal and Clinical Decision Support

- **Objective:** Introduce a dedicated **Patient Portal** alongside the existing Doctor Portal, enabling patient self-registration/login, explicit consent-based doctor linking, clinician clinical notes, patient report access, and structured pre-conception vs. prenatal vs. diagnostic screening decision support.
- **Implementation Strategy:**
  - Extend data models with `PatientAccount` (or unified `User` role linking to `Patient`), `DoctorPatientConsent` (grant/revoke consent status + timestamp), and `ClinicalNote` (doctor-authored notes + screening stage tags).
  - Build separate Patient Portal routes (`/patient-portal`, `/patient-portal/profile`, `/patient-portal/consent`, `/patient-portal/reports`, `/patient-portal/assistant`) while keeping all existing Doctor Portal routes intact.
  - Enforce consent checks: doctors only view/edit linked patients who have active consent (seeded synthetic demo couples pre-linked with documented demo consent so existing workflows stay unbroken).
  - Enhance Clinical Decision Support panels to explicitly separate **Pre-Conception Carrier Screening**, **Prenatal Screening**, and **Confirmatory Diagnostic Testing**.
- **Required Inputs:** Existing `Patient`, `Doctor`, and `Assessment` models; role-aware auth tokens.
- **Files to be Created or Modified:**
  - Create `backend/models/consent.py`, `backend/models/clinical_note.py`, `backend/models/patient_account.py`
  - Create `backend/api/patient_portal.py` and `backend/schemas/portal.py`
  - Modify `backend/api/auth.py`, `backend/api/patients.py`, `backend/services/seed_service.py`
  - Create `frontend/src/pages/patient/{PatientDashboard,PatientConsent,PatientReports,PatientFamilyView}.jsx`
  - Modify `frontend/src/App.jsx`, `frontend/src/pages/Login.jsx` (role selector: Doctor Portal vs. Patient Portal), `frontend/src/pages/PatientDetails.jsx` (clinical notes & screening classification)
  - Create `backend/tests/test_patient_portal_consent.py`
- **Expected Outputs:** Working dual-portal architecture (Doctor Portal + Patient Portal) with explicit consent grant/revoke workflow, clinical notes, and structured screening-stage decision support.
- **Testing Strategy:** API and RBAC tests verifying that revoking consent blocks doctor access to patient records, granting consent restores access, and patients cannot access other patients' records or doctor-only endpoints.
- **Acceptance Criteria:** Separate patient login works; consent revocation immediately enforces `403 Forbidden` on unconsented doctor reads; clinical decision support clearly categorizes pre-conception, prenatal, and diagnostic options.
- **Current Completion Status:** **Pending**.

---

### PHASE 8: Guardrails, Privacy and Security

- **Objective:** Harden platform privacy, medical safety guardrails, field-level data encryption, role-based access control (RBAC), citation verification, and immutable audit logging across all endpoints.
- **Implementation Strategy:**
  - **Encryption at Rest:** Encrypt sensitive patient contact/medical text columns using symmetric authenticated encryption (`cryptography.fernet` with env-configured `GENEBRIDGE_ENCRYPTION_KEY`) via SQLAlchemy `TypeDecorator` helpers.
  - **Immutable Audit Logs:** Record all auth events, patient reads/writes/deletes, consent changes, genetic calculations, RAG queries, and PDF exports in an `AuditLog` table (`actor_id`, `actor_role`, `action`, `resource_type`, `resource_id`, `timestamp`, `outcome`), viewable by authorized clinicians/admins.
  - **Medical & RAG Guardrails:** Add output validator checking RAG responses for prohibited deterministic diagnostic claims, unverified URLs/citations, or leaked PII tokens.
  - **Role-Based Access Control:** Enforce strict `doctor` vs. `patient` dependencies on every FastAPI endpoint; disable auto-seeded demo login banners/credentials when `ENVIRONMENT=production`.
- **Required Inputs:** `cryptography` package, existing auth & API routes, RAG pipeline (Phase 4), Consent model (Phase 7).
- **Files to be Created or Modified:**
  - Modify `backend/requirements.txt` (add `cryptography`)
  - Create `backend/security/encryption.py`, `backend/security/guardrails.py`, `backend/security/rbac.py`
  - Create `backend/models/audit_log.py` and `backend/api/audit.py`
  - Modify `backend/models/patient.py`, `backend/api/*.py`, `backend/services/report_service.py`
  - Create `backend/tests/test_security_guardrails.py`
- **Expected Outputs:** Encrypted sensitive DB fields, queryable audit trail, verified citation/guardrail middleware, and strict RBAC enforcement.
- **Testing Strategy:** Security test suite verifying ciphertext storage in raw SQLite, audit log creation on sensitive operations, cross-role `403` isolation, PII leakage rejection in RAG guardrails, and production-mode demo-credential suppression.
- **Acceptance Criteria:** Raw SQLite inspection shows encrypted sensitive strings; every sensitive mutation creates an `AuditLog` row; guardrail tests block ungrounded citations or PII transmission.
- **Current Completion Status:** **Pending**.

---

### PHASE 9: UI Enhancement with Google Stitch

- **Objective:** Elevate the clinical SaaS visual polish, accessibility, and interactive workflows across both Doctor and Patient portals using **Google Stitch** design assets and **React Flow** pedigree visualization while preserving 100% of existing functionality.
- **Implementation Strategy:**
  - Generate/refine high-trust medical UI layouts using **Google Stitch** (consistent navy/teal/slate palette, responsive layouts, dual-portal navigation, accessible contrast, and clear clinical disclaimer banners).
  - Upgrade `FamilyTree.jsx` using **React Flow** (`reactflow`) for interactive zoom/pan 3-generation pedigree graphs with color-coded status nodes (`Affected` red, `Confirmed Carrier` orange, `No Known Condition` green, `Unknown` grey) while preserving Add/Edit/Delete family member modals.
  - Maintain full responsiveness across desktop and mobile viewports with zero broken buttons or dead routes.
- **Required Inputs:** Google Stitch UI designs/exports, `reactflow` npm package, existing React pages & components.
- **Files to be Created or Modified:**
  - Modify `frontend/package.json` (add `reactflow`)
  - Modify `frontend/src/components/{FamilyTree,Sidebar,Navbar,PunnettSquare,ChatInterface}.jsx`
  - Modify `frontend/src/pages/{Dashboard,GeneticAnalysis,Assistant,Reports,Login}.jsx` and Patient Portal pages
- **Expected Outputs:** Polished, cohesive, interactive React Flow family pedigree and Stitch-enhanced Doctor/Patient UIs preserving all Phase 0–8 capabilities.
- **Testing Strategy:** Production `vite build`, component smoke checks, responsive viewport inspection, and full interactive browser verification (with Chrome remote debugging enabled).
- **Acceptance Criteria:** Zero console/runtime errors, `vite build` succeeds, React Flow tree renders all 3 generations accurately, and every interactive form/button remains functional.
- **Current Completion Status:** **Pending**.

---

### PHASE 10: Complete Testing and Validation

- **Objective:** Execute comprehensive end-to-end verification across the genetic inheritance engine, Scikit-learn ML models, ChromaDB RAG pipeline, security/privacy/audit controls, FastAPI APIs, and live React browser workflows.
- **Implementation Strategy:**
  - Run complete automated Pytest suite covering unit, integration, ML evaluation, RAG grounding, encryption, RBAC, and audit logging.
  - Run frontend build checks and full automated browser E2E verification (covering Doctor login, Patient login, Consent grant/revoke, Patient CRUD, React Flow Family Tree, AR/AD/X-linked genetic calculations + Unknown handling, RAG chat citations, ML triage disclaimer display, and PDF report download).
  - Verify all clinical guardrails (e.g., pre-conception vs. prenatal vs. diagnostic wording, non-inference from family history, no PII sent to external AI).
- **Required Inputs:** Completed Phases 1–9, Chrome remote debugging enabled (or Playwright/Selenium test runner) for live E2E UI tests.
- **Files to be Created or Modified:**
  - Create `backend/tests/test_e2e_workflows.py`
  - Create `docs/TEST_VALIDATION_REPORT.md` (with actual observed test outputs)
- **Expected Outputs:** Verified pass results across all backend, ML, RAG, security, and frontend browser test suites.
- **Testing Strategy:** Zero-mocking end-to-end API + UI test execution with recorded pass/fail logs.
- **Acceptance Criteria:** 100% of backend unit/integration/security tests pass; automated browser E2E suite passes across both portals; zero critical or high-severity defects remain.
- **Current Completion Status:** **Pending**.

---

### PHASE 11: GitHub and Render Deployment

- **Objective:** Package the academic prototype cleanly for version control on **GitHub** and reproducible cloud hosting on **Render**, with persistent storage configuration, environment-variable hygiene, and complete documentation.
- **Implementation Strategy:**
  - Initialize Git repository with a strict `.gitignore` (excluding `.env`, `.venv/`, `node_modules/`, `genebridge.db`, `chroma_db/`, ML raw caches) and clean commit history.
  - Add Render deployment configuration (`render.yaml`) defining:
    - **Backend Web Service (Python/FastAPI):** Build command (`pip install -r requirements.txt`), start command (`uvicorn main:app --host 0.0.0.0 --port $PORT`), and a **Render Persistent Disk** mounted for SQLite (`genebridge.db`) and `chroma_db/`.
    - **Frontend Static Site (React/Vite):** Build command (`npm install && npm run build`), publish directory (`dist`), with SPA rewrite rule (`/* -> /index.html`) and `VITE_API_URL` configured.
  - Enforce environment separation (`ENVIRONMENT=production` disables hardcoded demo credential hints and requires strong `GENEBRIDGE_JWT_SECRET`, `GENEBRIDGE_ENCRYPTION_KEY`, and optional `GEMINI_API_KEY`).
  - Finalize `README.md`, `architecture.md`, and `problem_statement.md` (once official synopsis PDF is provided).
- **Required Inputs:** GitHub repository access, Render account/configuration, validated build from Phase 10.
- **Files to be Created or Modified:**
  - Create `.gitignore`, `.env.example`, `render.yaml`
  - Update `README.md` with deployment steps and environment variable reference
  - Create `architecture.md` and `problem_statement.md`
- **Expected Outputs:** Clean GitHub repository and live academic prototype deployed on Render (API + Frontend) with persistent disk storage and zero exposed secrets.
- **Testing Strategy:** Verify clean clone + environment setup, test production build locally (`ENVIRONMENT=production`), and run post-deploy smoke checks (`/api/health`, `/docs`, login, calculation, PDF download) against Render URLs.
- **Acceptance Criteria:** Repo contains zero secrets or local `.db`/`.env` files; Render backend and frontend deploy cleanly; persistent disk retains records across service restarts.
- **Current Completion Status:** **Pending**.

---

## 4. Requirements Traceability Matrix (RTM)

> **Important Note on Official Synopsis Traceability:** Because `GeneHealth_Mini_Project_Synopsis.pdf` and `GeneBridge_AI_Project_Blueprint.pdf` are not yet present in `c:\Users\harsh\GeneHealth\docs\`, rows specifically referencing those unread documents are flagged for verification once uploaded. All confirmed platform requirements are traced below.

| Req ID | Requirement Description | Source | Target Phase(s) | Implementation Component(s) | Current Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RTM-01** | Doctor authentication, registration, demo login, hashed passwords, protected routes | MVP Spec & Extension Plan | Phase 0, Phase 8 | `backend/api/auth.py`, `backend/services/auth_service.py`, `frontend/src/pages/Login.jsx`, `Register.jsx` | **Implemented (MVP)** |
| **RTM-02** | Doctor Dashboard with live SQLite KPIs, overview chart, activity feed & alerts | MVP Spec | Phase 0 | `backend/api/patients.py` (`/api/dashboard/stats`), `frontend/src/pages/Dashboard.jsx` | **Implemented (MVP)** |
| **RTM-03** | Patient & Partner CRUD with synthetic records and genetic status tracking | MVP Spec & Extension Plan | Phase 0, Phase 7 | `backend/api/patients.py`, `backend/models/patient.py`, `frontend/src/pages/Patients.jsx`, `PatientDetails.jsx` | **Implemented (MVP)** |
| **RTM-04** | Three-generation ancestral family tree (Maternal/Paternal, 4 color indicators, add/edit) | MVP Spec | Phase 0, Phase 9 | `backend/api/family.py`, `frontend/src/components/FamilyTree.jsx`, `FamilyTreePage.jsx` | **Implemented (MVP)**; React Flow upgrade in **Phase 9** |
| **RTM-05** | Autosomal Recessive Mendelian engine (`HBB`, `CFTR`) + Punnett square + `Unknown` guardrail | MVP Spec | Phase 0 | `backend/genetic_engine/inheritance.py`, `PunnettSquare.jsx`, `GeneticAnalysis.jsx` | **Implemented (MVP)** |
| **RTM-06** | Downloadable ReportLab PDF assessment report with educational prototype disclaimer | MVP Spec | Phase 0, Phase 5 | `backend/services/report_service.py`, `backend/api/reports.py`, `Reports.jsx` | **Implemented (MVP)**; AD/X-linked support in **Phase 5** |
| **RTM-07** | Automated live browser E2E verification of existing MVP UI | Phase 0 Verification | Phase 0, Phase 10 | `backend/tests/verify_browser_mvp.py` (Playwright + Headless Chrome) | **Implemented & Passed (Phase 0)** |
| **RTM-08** | Curated, licensed public medical knowledge base + synthetic genetic cohort generation | Extension Plan | Phase 1 | `backend/data_pipeline/`, `data/processed/`, `data/synthetic/` | **Pending (Phase 1)** |
| **RTM-09** | Section-aware medical document chunking with traceable citation metadata | Extension Plan | Phase 2 | `backend/rag/chunker.py`, `data/processed/medical_chunks.jsonl` | **Pending (Phase 2)** |
| **RTM-10** | Vector embeddings & persistent ChromaDB storage | Extension Plan | Phase 3 | `backend/rag/vector_store.py`, `backend/chroma_db/` | **Pending (Phase 3)** |
| **RTM-11** | Evidence-based RAG clinical assistant via configurable LLM API (de-identified queries, verified citations) | Extension Plan | Phase 4 | `backend/services/assistant_service.py`, `backend/rag/retriever.py`, `Assistant.jsx` | **Pending (Phase 4)** *(Demo stub active in MVP)* |
| **RTM-12** | Autosomal Dominant (`Huntington Disease`) & X-Linked Recessive (`Hemophilia A`, `DMD`) inheritance engines | MVP Spec & Extension Plan | Phase 5 | `backend/genetic_engine/inheritance.py`, `tests/test_genetic_engine.py` | **Pending (Phase 5)** *(Placeholders active in MVP)* |
| **RTM-13** | Logistic Regression & Random Forest ML models on synthetic data vs. rule baseline (non-overriding) | Extension Plan | Phase 6 | `backend/ml/train_models.py`, `backend/ml/predictor.py`, `backend/api/ml.py` | **Pending (Phase 6)** |
| **RTM-14** | Separate Patient Portal accounts, consent-based doctor linking, clinical notes & screening-stage distinction | Extension Plan | Phase 7 | `backend/models/{consent,clinical_note,patient_account}.py`, `frontend/src/pages/patient/` | **Pending (Phase 7)** |
| **RTM-15** | Field-level encryption, RBAC, immutable audit logs, RAG citation/PII guardrails & secret hygiene | Extension Plan | Phase 8 *(applied continuously)* | `backend/security/{encryption,guardrails,rbac}.py`, `backend/models/audit_log.py` | **Pending (Phase 8)** *(Basic PBKDF2/JWT in MVP)* |
| **RTM-16** | Google Stitch UI enhancement + React Flow pedigree integration | Extension Plan | Phase 9 | `frontend/src/components/FamilyTree.jsx`, Stitch-refined pages | **Pending (Phase 9)** |
| **RTM-17** | Full-system testing & validation (Engine, ML, RAG, Privacy, Frontend, Backend E2E) | Extension Plan | Phase 10 | `backend/tests/`, `docs/TEST_VALIDATION_REPORT.md` | **Pending (Phase 10)** |
| **RTM-18** | GitHub version control & Render deployment with persistent DB/vector storage | Extension Plan | Phase 11 | `.gitignore`, `.env.example`, `render.yaml`, `README.md` | **Pending (Phase 11)** |
| **RTM-19** | Verification against `GeneHealth_Mini_Project_Synopsis.pdf` & `GeneBridge_AI_Project_Blueprint.pdf` | Reference PDFs | Pre-Phase 1 Gate | `docs/` (currently missing from workspace) | **Blocked / Pending Upload** |

---

## 5. Approval Gate

Per project instructions, **Phase 1 implementation has not started**. Please review this `implementation.md` roadmap (and optionally place `GeneHealth_Mini_Project_Synopsis.pdf` / `GeneBridge_AI_Project_Blueprint.pdf` in `docs/` if you want RTM-19 verified against the official PDFs) and confirm approval before proceeding to **Phase 1**.
