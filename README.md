# BriefReady

**BriefReady** is an AI-powered Project Brief Review and Requirement Analysis Platform developed by **Team Oni Protocol**.

It transforms vague, incomplete, and unstructured client messages into structured, editable, evidence-backed project briefs before development or quotation begins.

## Core Principles

- **AI interprets. Python verifies. Pydantic enforces. Humans approve.**
- Every requirement is categorized as:
  - `CONFIRMED` — Explicitly supported by the client's original message.
  - `UNCLEAR` — Mentioned by the client but requires clarification.
  - `MISSING` — Essential project information not provided.
- **Privacy first:** No database in the MVP, no logging of original client request text, and all AI provider API keys stay strictly on the backend.

## Project Structure

- `backend/` — Python, FastAPI, Pydantic, Uvicorn, managed with `uv` (`pyproject.toml`, `uv.lock`).
- `frontend/` — Next.js (JavaScript, App Router), React, Tailwind CSS, Lucide React.

## Local Development

### Backend

```powershell
cd d:\BriefReady\backend
Copy-Item .env.example .env
uv sync --frozen
uv run uvicorn app.main:app --reload --port 8000
```

API endpoints (Phase 1):
- `GET /` — Basic API metadata
- `GET /health` — Backend health status & safe AI provider metadata
- `POST /api/v1/analyze` — Request validation & honest Phase 1 foundation response
- `GET /docs` — Interactive Swagger documentation

Backend verification:

```powershell
cd d:\BriefReady\backend
uv run pytest
uv run ruff check .
```

### Frontend

```powershell
cd d:\BriefReady\frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Frontend verification:

```powershell
cd d:\BriefReady\frontend
npm run lint
npm run build
```

Open `http://localhost:3000` in your browser.
