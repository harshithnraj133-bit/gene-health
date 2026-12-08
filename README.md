# GeneBridge AI — Ancestral Genetic Risk Assessment & Clinical Decision Support System

> **Educational Decision-Support Prototype:** Built as an academic MVP using synthetic demonstration records only. Not a clinically validated diagnostic system.

## Overview

GeneBridge AI helps clinicians manage pre-conception couple records, visualize three-generation maternal and paternal family medical histories, compute validated Mendelian autosomal recessive inheritance probabilities, review screening options, inspect an evidence-grounded clinical assistant interface, and export structured ReportLab PDF reports.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Lucide React, Axios
- **Backend:** Python, FastAPI, SQLAlchemy, Pydantic, ReportLab, PyJWT
- **Database:** SQLite (`backend/genebridge.db`, auto-initialized and seeded on startup)
- **Testing:** Pytest + HTTPX

## Quick Start

### 1. Start the Backend (FastAPI)

```powershell
cd backend
.\.venv\Scripts\uvicorn.exe main:app --reload --host 127.0.0.1 --port 8000
```

API docs (Swagger UI): `http://127.0.0.1:8000/docs`

### 2. Start the Frontend (React + Vite)

```powershell
cd frontend
npm.cmd run dev
```

Application URL: `http://localhost:5173`

### Demo Clinician Credentials

- **Email:** `dr.sharma@genebridge.demo`
- **Password:** `GeneBridge2026!`
- *(Or click **One-Click Demo Doctor Login** on the login page.)*
