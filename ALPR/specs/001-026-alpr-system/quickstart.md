# Quickstart: ALPR System Workflows (UC-01 to UC-26)

## Part I - Admin Portal Workflows (UC-01 to UC-09)


### Purpose

This quickstart explains how Codex should scaffold and verify the ALPR
operations platform planned for `001-026-alpr-system`.

### Planned Runtime Layout

- `backend/`: FastAPI service for auth, registry, rules, audit, versions, and
  exports
- `admin-web/`: React admin SPA for browser-based admin workflows
- `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/contracts/`: OpenAPI contract for current admin
  workflows

Future batch note:

- A later operator/mobile batch can integrate against the same backend using
  versioned registry, rule, enforcement, audit, and export resources, but no
  Android client setup is part of this quickstart.

### Suggested Local Setup

#### Backend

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

#### Admin Web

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

### Contract-First Workflow

1. Implement backend request and response schemas from
   `contracts/admin-portal-api.openapi.yaml`.
2. Generate or hand-write the admin web service client from the same contract.
3. Keep contract changes synchronized with `spec.md` and `data-model.md`.
4. Treat registry versions, rule versions, enforcement records, and audit
   resources as stable backend surfaces that future operator/mobile batches can
   consume or extend.
5. Wire the login screen's password-reset entry point to the configured hosted
   reset URL and return users to the login screen after reset completion.

### Verification Order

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

### High-Risk Areas

- upload commit atomicity
- normalization consistency between upload and enforcement matching
- API/schema drift between registry and rule resources and the future
  operator/mobile integration batch
- redaction behavior across record detail, audit history, and exports
- queued export lifecycle and 24-hour retention expiry
- cross-rule validation between character constraints and format rules
- operational alert thresholds for upload failures, unknown-status commits, and
  stuck export jobs

## Part II - Operator Workflows (UC-10 to UC-17)


### 1) Confirm Spec and Plan Inputs
- Spec: `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md`
- Plan: `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/plan.md`
- Canonical references:
  - `Automated-License-Plate-Recognition/UC_Scenarios/UC-10.md` .. `UC-17.md`
  - `Automated-License-Plate-Recognition/AT/AT-10.md` .. `AT-17.md`

### 2) Conformance Walkthrough by Use Case Group
- US-10: Validate Android access/install/launch/auth and extension failure paths.
- US-11..13: Validate single-tap startup, continuous foreground hands-free scanning, and auto detect/recognize flows.
- US-14..15: Validate stabilization and ambiguity-resolution behavior including unresolved/tie paths.
- US-16..17: Validate offline on-device matching, queued upload retry, and full/failed/partial sync handling.

### 3) Acceptance Validation
Execute acceptance suites as traceability source:
- `AT-10.1`..`AT-10.7`
- `AT-11.1`..`AT-11.5`
- `AT-12.1`..`AT-12.5`
- `AT-13.1`..`AT-13.5`
- `AT-14.1`..`AT-14.4`
- `AT-15.1`..`AT-15.5`
- `AT-16.1`..`AT-16.4`
- `AT-17.1`..`AT-17.4`

### 4) Evidence Checklist
- Record pass/fail outcome per AT case.
- Capture deviations from UC main/extension flows.
- Confirm no mixed-version sync activation for registry/constraints.
- Confirm offline decisions use local snapshots and queue upload events.

### 5) Exit Criteria
- All UC-10..17 core flows are represented in implementation tasks.
- All AT-10..17 acceptance paths are test-mapped.
- Constitution gates remain PASS after design.

## Part III - Local Enforcement and Compliance (UC-18 to UC-26)


### 1) Confirm Spec and Plan Inputs

- Spec: `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md`
- Plan: `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/plan.md`
- Canonical references:
  - `Automated-License-Plate-Recognition/UC_Scenarios/UC-18.md` .. `UC-26.md`
  - `Automated-License-Plate-Recognition/AT/AT-18.md` .. `AT-26.md`

### 2) Conformance Walkthrough by Use Case Group

- `UC-18..20`: Validate local matching, authorized indication, and
  unauthorized-only violation creation.
- `UC-21..22`: Validate evidence capture, incomplete-evidence flagging, local
  queueing, upload acknowledgement, and interrupted/rejected upload handling.
- `UC-23`: Validate reviewer authentication, authorization, violation retrieval,
  incomplete-evidence visibility, and empty/error states.
- `UC-24..26`: Validate encrypted transport/storage, auditable admin activity,
  and retention/minimization enforcement outcomes.

### 3) Acceptance Validation

Execute acceptance suites as traceability source:

- `AT-18.1` .. `AT-18.5`
- `AT-19.1` .. `AT-19.3`
- `AT-20.1` .. `AT-20.4`
- `AT-21.1` .. `AT-21.7`
- `AT-22.1` .. `AT-22.6`
- `AT-23.1` .. `AT-23.6`
- `AT-24.1` .. `AT-24.8`
- `AT-25.1` .. `AT-25.5`
- `AT-26.1` .. `AT-26.6`

### 4) Evidence Checklist

- Record pass/fail outcome per AT case.
- Confirm local matching uses the canonical normalized plate value.
- Confirm unresolved registry states do not emit false authorized or violation
  outcomes.
- Confirm incomplete evidence remains explicit during storage, upload, and
  reviewer display.
- Confirm upload success is represented only after backend acknowledgement.
- Confirm reviewer denial and retrieval errors do not leak stale or unrelated
  data.
- Confirm encrypted transport/storage, audit failure surfacing, and retention
  enforcement behaviors match the contracts.

### 5) Exit Criteria

- All `UC-18..26` core and extension flows are represented in implementation
  tasks.
- All `AT-18..26` acceptance paths are test-mapped.
- Constitution gates remain PASS after design.
- Operator, reviewer, and compliance states remain traceable without unbacked
  behavioral drift.
