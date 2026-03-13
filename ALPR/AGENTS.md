# ALPR Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-03-11

## Active Technologies
- Kotlin for Android operator workflows; Python 3.11 for backend services; TypeScript 5.6 for reviewer/admin web surfaces (001-remaining-uc-at)

- Python 3.11 backend with FastAPI, Pydantic v2, SQLAlchemy 2.x, and Alembic
- TypeScript 5.6 admin web UI with React 18, Vite, TanStack Query, React Router, and Playwright
- PostgreSQL 16 for primary data and S3-compatible object storage for staged uploads and exports

## Project Structure

```text
backend/
admin-web/
specs/
```

## Commands

- `cd backend && pytest`
- `cd backend && ruff check .`
- `cd admin-web && npm test`
- `cd admin-web && npm run dev`

## Code Style

- Python backend: follow standard FastAPI and SQLAlchemy conventions with typed Pydantic models
- TypeScript admin web: follow React and Vite conventions with route and query state kept explicit

## Recent Changes
- 001-remaining-uc-at: Added Kotlin for Android operator workflows; Python 3.11 for backend services; TypeScript 5.6 for reviewer/admin web surfaces

- 001-009-admin-workflows: Scoped the current batch to admin web workflows plus backend-owned registry, rule, audit, and export resources, while preserving future mobile/operator linkage through stable backend data contracts

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
