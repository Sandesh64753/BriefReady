# BriefReady

**BriefReady** is an AI-powered project brief review and requirement analysis platform that transforms vague and incomplete client messages into structured, editable, evidence-backed project briefs.

## Core Principles

- **LLM interprets. Python verifies. Pydantic enforces. Humans approve.**
- Every requirement is categorized as:
  - `CONFIRMED`: Explicitly supported by client text.
  - `UNCLEAR`: Mentioned but requires clarification.
  - `MISSING`: Essential information not provided.
- **Privacy first:** No database in the MVP, no logging of original client request text, and all AI provider API keys stay strictly on the backend.

## Project Structure

- `backend/` — Python, FastAPI, Pydantic, managed with `uv` (`pyproject.toml`, `uv.lock`).
- `frontend/` — Next.js (JavaScript, App Router) + Tailwind CSS.

## Local Development (Phase 1)

### Backend

```powershell
cd d:\BriefReady\backend
Copy-Item .env.example .env
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

Run backend tests:

```powershell
cd d:\BriefReady\backend
uv run pytest
```

### Frontend

```powershell
cd d:\BriefReady\frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```

Open http://localhost:3000 in your browser.
