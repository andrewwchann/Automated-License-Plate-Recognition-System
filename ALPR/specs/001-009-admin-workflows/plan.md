# Implementation Plan: Admin Portal Registry Operations

**Branch**: `001-009-admin-workflows` | **Date**: `2026-03-11` | **Spec**: `spec.md`
**Input**: Feature specification from `/specs/001-009-admin-workflows/spec.md`

## Summary

Deliver the admin side of the ALPR operations platform as a web-based UI plus a
shared backend that owns authentication, registry uploads, jurisdiction rules,
role management, audit history, enforcement-data review, and exports.
PostgreSQL remains the system of record, object storage holds upload and export
artifacts, and long-running export or staged-processing work runs through
persisted jobs so admin workflows stay traceable and recoverable. The backend
must also preserve versioned registry and rule resources that a future Android
operator client can consume in a later feature batch, but no Android client or
mobile sync implementation is in scope for this plan.

## Technical Context

**Language/Version**: Python 3.11 (backend), TypeScript 5.6 (admin web)  
**Primary Dependencies**: FastAPI, Pydantic v2, SQLAlchemy 2.x, Alembic, React 18, Vite, TanStack Query, React Router, Playwright  
**Storage**: PostgreSQL 16 for primary data, S3-compatible object storage for staged upload files and generated exports  
**Testing**: pytest, pytest-asyncio, httpx contract/integration tests, Vitest, Playwright  
**Target Platform**: Linux-hosted backend and modern desktop browsers for Admin users  
**Project Type**: Web admin platform with a shared backend prepared for future operator/mobile integration  
**Performance Goals**: admin login, registry/enforcement lists, audit history, and version-history pages return success or safe failure within 5 seconds p95; supported 10,000-row upload reaches review summary within 30 seconds; exports over 5,000 rows or exceeding 5 seconds of synchronous generation queue immediately and expose status without blocking the UI  
**Constraints**: RBAC enforcement on every admin route; no partial commits for registry/rule/role changes; append-only audit/version history; upload cap of 10,000 rows; export files retained for 24 hours; restricted fields must be redacted rather than leaked; invalid-credential failures are escalated at 5 or more failures for the same user account or source within 15 minutes; upload header aliases and format-rule tokens are limited to the vocabularies defined in the spec; the login screen links to an external auth-managed password-reset flow rather than implementing first-party reset APIs in this batch; backend resources for registry versions and jurisdiction rules must remain stable enough for future operator/mobile consumption  
**Scale/Scope**: low-concurrency admin portal, jurisdiction-scoped registry/version state, tens of thousands of enforcement records per filtered query window, and background export/staged-processing jobs

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `Code quality`: PASS. Bounded contexts are split into auth, registry, rules,
  review, audit, and export services to keep coupling low and domain logic
  readable.
- `Testing rigor`: PASS. Unit, integration, contract, and browser test layers
  cover the workflows in scope. The constitution's perception-evaluation
  requirements do not apply in this batch because no image/video or model
  behavior is being implemented here.
- `UX consistency`: PASS. Terminology, flows, and errors are derived from
  `UC-01.md` through `UC-09.md` plus accepted clarifications.
  Implementation tasks also include explicit UI copy review and screenshot
  capture for the shipped browser workflows.
- `Repository context`: PASS. The plan is grounded in `UC_Scenarios/UC-XX.md`
  and `AT/AT-XX.md` as required by the constitution.
- `Non-functional requirements`: PASS. Latency, integrity, retry, audit, and
  redaction expectations are explicitly carried from the validated spec.
  Monitoring, alerting, and rollback expectations are documented below. Future
  mobile/operator integration is preserved only as a backend-compatibility
  consideration, not as current implementation scope.
- `Governance`: PASS. No constitution exceptions are required for this design.

**Post-Design Re-check**: PASS. `research.md`, `data-model.md`,
`contracts/admin-portal-api.openapi.yaml`, and `quickstart.md` preserve the
same gates and do not introduce new violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-009-admin-workflows/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── admin-portal-api.openapi.yaml
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── api/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── dependencies/
│   ├── models/
│   ├── repositories/
│   ├── services/
│   ├── jobs/
│   └── lib/
└── tests/
    ├── contract/
    ├── integration/
    └── unit/

admin-web/
├── src/
│   ├── components/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   └── lib/
└── tests/
    ├── e2e/
    └── unit/
```

**Structure Decision**: Use a shared `backend/` and a separate `admin-web/` UI
for the workflows defined in `UC-01.md` through `UC-09.md`. The backend is the
source of truth for registry versions, jurisdiction rules, enforcement records,
audit history, and export jobs. Those resources are intentionally modeled so a
future Android/operator batch can integrate against the same backend without
redefining core data ownership, but no Android client or mobile-specific API
surface is part of this batch. Shared admin API shapes remain contract-first
from `contracts/admin-portal-api.openapi.yaml`.

## Operational Readiness

- **Monitoring and alerting**: Emit service-level metrics and alerts for login
  failures at or above 5 failures for the same user account or source within 15
  minutes, registry upload parse or commit failures, repeated unknown-status
  uploads, audit/version query failures, and export job failures or stuck queued
  jobs. These alerts are part of release readiness and post-deployment checks.
- **Rollback plan**: Treat registry versions, constraint sets, and format-rule
  sets as append-only versioned resources so the backend can preserve the prior
  active state when a commit fails. High-risk releases must identify the prior
  active registry or rule version and the migration rollback path if schema
  changes are introduced.
- **Password reset dependency**: The admin login page must expose a
  password-reset entry point, but the reset workflow itself is delegated to the
  existing authentication provider or hosted reset page. This batch owns the
  entry point and return-to-login behavior only, not a first-party reset API.
- **UX release artifacts**: Browser-facing releases in this batch must include
  updated user-facing copy review notes and reference screenshots for login,
  upload review, record review, rule editing, audit history, and export flows
  so the constitution's UX consistency gate is evidenced at release time.

## Complexity Tracking

No constitution violations or justified exceptions were identified.
