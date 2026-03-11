# Quickstart: Admin Portal Registry Operations

## Purpose

This quickstart explains how Codex should scaffold and verify the ALPR
operations platform planned for `001-009-admin-workflows`.

## Planned Runtime Layout

- `backend/`: FastAPI service for auth, registry, rules, audit, versions, and
  exports
- `admin-web/`: React admin SPA for browser-based admin workflows
- `specs/001-009-admin-workflows/contracts/`: OpenAPI contract for current admin
  workflows

Future batch note:

- A later operator/mobile batch can integrate against the same backend using
  versioned registry, rule, enforcement, audit, and export resources, but no
  Android client setup is part of this quickstart.

## Suggested Local Setup

### Backend

1. Create a Python 3.11 virtual environment.
2. Install backend dependencies:
   - `fastapi`
   - `uvicorn`
   - `sqlalchemy`
   - `alembic`
   - `psycopg`
   - `pydantic`
   - `pytest`
   - `pytest-asyncio`
   - `httpx`
3. Configure environment variables:
   - `DATABASE_URL`
   - `OBJECT_STORAGE_ENDPOINT`
   - `OBJECT_STORAGE_BUCKET`
   - `OBJECT_STORAGE_ACCESS_KEY`
   - `OBJECT_STORAGE_SECRET_KEY`
   - `SESSION_SECRET`
   - `PASSWORD_RESET_URL`
4. Apply database migrations.
5. Run the API locally with reload enabled.

### Admin Web

1. Create a Node.js 22 project under `admin-web/`.
2. Install admin web dependencies:
   - `react`
   - `react-dom`
   - `react-router-dom`
   - `@tanstack/react-query`
   - `vite`
   - `vitest`
   - `playwright`
3. Configure:
   - `VITE_API_BASE_URL`
   - `VITE_PASSWORD_RESET_URL`
4. Run the SPA locally against the backend.

## Contract-First Workflow

1. Implement backend request and response schemas from
   `contracts/admin-portal-api.openapi.yaml`.
2. Generate or hand-write the admin web service client from the same contract.
3. Keep contract changes synchronized with `spec.md` and `data-model.md`.
4. Treat registry versions, rule versions, enforcement records, and audit
   resources as stable backend surfaces that future operator/mobile batches can
   consume or extend.
5. Wire the login screen's password-reset entry point to the configured hosted
   reset URL and return users to the login screen after reset completion.

## Verification Order

1. Contract tests for auth, registry upload, records, rules, role management,
   audit/history, and export APIs
2. Backend integration tests for transactional integrity, audit/version
   behavior, unknown-status recovery, and queued export lifecycle
3. Admin web unit tests for form, table, and error-state behavior
4. Playwright scenarios for:
   - admin login and non-admin denial
   - password-reset entry-point navigation and return-to-login behavior
   - registry upload review and commit/cancel
   - registry and enforcement filtering, sorting, pagination, and retry states
   - rule editing with validation conflicts
   - role management
   - audit/version history review
   - export request, queued status, ready download, and retry

## High-Risk Areas

- upload commit atomicity
- normalization consistency between upload and enforcement matching
- API/schema drift between registry and rule resources and the future
  operator/mobile integration batch
- redaction behavior across record detail, audit history, and exports
- queued export lifecycle and 24-hour retention expiry
- cross-rule validation between character constraints and format rules
- operational alert thresholds for upload failures, unknown-status commits, and
  stuck export jobs
