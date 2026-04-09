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

## Run Locally (Full Site)

Use two terminals.

1. Terminal 1: start backend
   - `cd backend`
   - `python3.11 -m venv .venv && source .venv/bin/activate`
   - `pip install -e .[dev]`
   - `uvicorn app:app --reload --app-dir src`

2. Terminal 2: start admin web
   - `cd admin-web`
   - `npm install`
   - `npm run dev`

3. Open the Vite URL shown in terminal output (typically `http://localhost:5173`).

## Test Commands

### Backend tests
- `cd backend && pytest`

### Frontend unit tests
- `cd admin-web && npm test`

### Frontend branch coverage
- `cd admin-web && npm test -- --coverage --reporter=dot`

Coverage output includes a summary table with `Branch` percentages and a detailed report in `admin-web/coverage/`.
