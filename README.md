# BriefReady

**BriefReady** is an AI-powered Project Brief Review and Requirement Analysis Platform developed by **Team Oni Protocol**.

It transforms vague, incomplete, and unstructured client messages into structured, editable, evidence-backed project briefs before development or quotation begins.

---

## Core Product Principle

> **LLM interprets. Python verifies. Pydantic enforces. Humans approve.**

BriefReady never presents AI-generated assumptions as confirmed client requirements. Every requirement is categorized into:

- **CONFIRMED** — Explicitly supported by a verified quote in the client's message with no unresolved negation or ambiguity.
- **UNCLEAR** — Mentioned by the client, but ambiguous, partially supported, or containing conflicting statements.
- **MISSING** — Essential project information absent from the message, detected deterministically by Python rules.

---

## Technology Stack

- **Frontend:** Next.js (App Router, JavaScript), React, Tailwind CSS, Lucide React
- **Backend:** Python 3.11+, FastAPI, Pydantic, Pydantic Settings, Uvicorn, HTTPX
- **AI Provider (Modular):** Groq (`llama-3.3-70b-versatile`)
- **Python Package Manager:** `uv` (`pyproject.toml` & `uv.lock`)
- **Deployment:** Vercel (frontend) & Render (backend)

---

## Architecture & Pipeline

1. **Client Message Submission:** User pastes an unstructured client message in `/analyze`.
2. **LLM Extraction:** FastAPI sends the message to the configured provider (`Gemini` or `Groq`) to extract candidate requirements and project metadata.
3. **Deterministic Python Verification:**
   - `evidence_matcher.py`: Verifies every quoted phrase against the original text (`verified`, `partially_verified`, `not_found`). Rejects invented quotes.
   - `negation_detector.py`: Detects clause-level exclusions (`"I do not want online payments"`, `"No login functionality"`).
   - `contradiction_detector.py`: Flags conflicting positive and negative statements for human review.
   - `classifier.py`: Conservatively classifies each item (`confirmed` vs. `unclear` vs. `excluded`).
   - `missing_checker.py`: Applies project-category-aware checklists (`ecommerce`, `portfolio`, `website`, `web_app`, `mobile_app`, `general`).
4. **Phase 3 Workflow:**
   - `question_service.py`: Generates prioritized clarification questions (`HIGH`, `MEDIUM`, `LOW`) while preserving manual edits.
   - `deliverables_service.py`: Builds an editable deliverables checklist traceable to requirement IDs.
   - `brief_service.py`: Generates a structured, editable, copy/print-ready project brief using Python templates.
   - `readiness_checker.py`: Evaluates `READY_TO_QUOTE`, `NOT_READY_TO_QUOTE`, or `NEEDS_HUMAN_REVIEW`.
   - `reply_service.py` & `comparison_service.py`: Independently analyzes client replies, preserves source provenance (`ORIGINAL_REQUEST` vs. `CLIENT_REPLY`), detects conflicts, and reports changes (`NEWLY_CONFIRMED`, `NEWLY_ADDED`, `UPDATED`, `RESOLVED`, `STILL_UNCLEAR`, `CONFLICTED`).
   - `approval_service.py`: Records explicit human approval while preserving outstanding warnings.

---

## Local Setup

### Backend

```powershell
cd backend
Copy-Item .env.example .env
# Edit .env and add your GROQ_API_KEY
uv sync --frozen
uv run uvicorn app.main:app --reload --port 8000
```

Verify backend tests, lint, and formatting:

```powershell
cd backend
uv run pytest
uv run ruff check .
uv run ruff format --check .
```

### Frontend

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

---

## Environment Variables

### Backend (`backend/.env.example`)
- `APP_ENV` — `development` or `production`
- `ALLOWED_ORIGINS` — Comma-separated frontend origins (e.g. `https://your-app.vercel.app`)
- `LLM_PROVIDER` — `groq`
- `LLM_MODEL` — `llama-3.3-70b-versatile`
- `LLM_TIMEOUT_SECONDS` — Provider request timeout (default `30`)
- `RATE_LIMIT_PER_MINUTE` — Per-IP rate limit for analysis endpoints (default `30`)
- `GROQ_API_KEY` — Kept strictly on the backend

### Frontend (`frontend/.env.example`)
- `NEXT_PUBLIC_API_URL` — Backend base URL (e.g. `http://localhost:8000` locally, or `https://your-render-backend-url` in production)

---

## API Endpoints

- `GET /` — API metadata
- `GET /health` — Health check & safe AI provider status
- `GET /docs` — Interactive OpenAPI/Swagger documentation
- `POST /api/v1/analyze` — Extract, verify, and classify requirements from `{"client_message": "..."}`
- `POST /api/v1/questions/generate` — Generate/regenerate clarification questions
- `POST /api/v1/deliverables/generate` — Generate traceable deliverables checklist
- `POST /api/v1/brief/generate` — Generate structured project brief
- `POST /api/v1/ready-check` — Evaluate Ready-to-Quote status
- `POST /api/v1/reply/analyze` — Analyze a client reply independently and compare changes
- `POST /api/v1/analysis/compare` — Compare previous vs. updated analysis states
- `POST /api/v1/brief/approve` — Record explicit human approval

---

## Deployment

### Docker (Single Container for Render Web Service)

Deploy the entire frontend + backend as **one Render Web Service** using the root [Dockerfile](Dockerfile):
1. Create a **Web Service** on Render connected to your GitHub repo.
2. Set **Language / Runtime** to **Docker** (Root Directory: `.`, Dockerfile Path: `./Dockerfile`).
3. Add Environment Variables:
   - `APP_ENV=production`
   - `LLM_PROVIDER=groq`
   - `LLM_MODEL=llama-3.3-70b-versatile`
   - `GROQ_API_KEY=<your_groq_api_key>`

### Docker Compose (Local Multi-Container)

Ensure `backend/.env` exists (copy from `backend/.env.example` and add your `GROQ_API_KEY`):

```powershell
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000` (`/health`, `/docs`)

### Render (Backend)
1. Create a new **Web Service** on Render connected to this repository (or use [render.yaml](render.yaml)).
2. Set **Root Directory** to `backend`.
3. **Build Command:** `uv sync --frozen`
4. **Start Command:** `uv run uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables: `LLM_PROVIDER=groq`, `LLM_MODEL=llama-3.3-70b-versatile`, `GROQ_API_KEY`, and `ALLOWED_ORIGINS` (your Vercel URL).

### Vercel (Frontend)
1. Import the repository in Vercel with **Root Directory** set to `frontend`.
2. Add environment variable: `NEXT_PUBLIC_API_URL=https://your-render-backend-url`.
3. Deploy.

---

## Hackathon Demonstration Scenario

1. **Initial Request:** Submit `"I need a modern website for my bakery. Customers should be able to order cakes online. I need it soon and my budget is limited."`
2. Inspect `CONFIRMED`, `UNCLEAR`, `MISSING`, clarification questions, deliverables, generated brief, and `NOT_READY_TO_QUOTE`.
3. **Client Reply:** Submit `"The website should launch by 15 February. My budget is around ₹30,000. We already have product photos. Customers can order online but pay at the shop."`
4. Inspect the Change Summary (`NEWLY_CONFIRMED`, `RESOLVED`), updated brief, recalculated readiness, and complete **Human Approval**.

---

## MVP Limitations

- No database in the initial MVP (session state resets on page reload).
- No user authentication.
- Live requirement extraction requires a valid `GROQ_API_KEY` on the backend.
- AI interpretations are conservative and may still require human review.
