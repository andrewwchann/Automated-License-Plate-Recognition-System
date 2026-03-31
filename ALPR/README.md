# Automated License Plate Recognition (ALPR)

This workspace now includes starter foundations for admin feature implementation:

- `backend/`: FastAPI + Python tooling scaffold
- `admin-web/`: React + Vite + test tooling scaffold
- `specs/`: contract and planning documents

## Backend

- `cd backend`
- `python3.11 -m venv .venv && source .venv/bin/activate`
- `pip install -e .[dev]`
- `pytest`
- `ruff check .`
- `uvicorn app:app --reload --app-dir src`

## Admin Web

- `cd admin-web`
- `npm install`
- Optional cloud API override: set `VITE_ALPR_CLOUD_API_BASE_URL` (defaults to `https://lrxxawq4kk.execute-api.us-east-1.amazonaws.com`)
- `npm run dev`
- `npm test`
- `npm run test:e2e`
