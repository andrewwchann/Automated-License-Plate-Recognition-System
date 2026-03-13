# Implementation Plan: UC-18 to UC-26 Local Enforcement and Compliance Batch

**Branch**: `001-remaining-uc-at` | **Date**: `2026-03-13` | **Spec**: `spec.md`
**Input**: Feature specification from `/specs/001-remaining-uc-at/spec.md`

## Summary

Deliver the remaining ALPR batch covering local operator enforcement outcomes,
violation evidence capture and upload, reviewer access to uploaded violations,
data-protection controls, administrative auditability, and retention/minimization
enforcement. The implementation spans an Android operator client, a Python
backend, and a React-based reviewer/admin web surface. Local matching and queue
durability stay device-resident for offline operation, while reviewer access,
encryption policy enforcement, audit persistence, and retention controls remain
backend-authoritative and traceable to canonical `UC-18..26` and `AT-18..26`.

## Technical Context

**Language/Version**: Kotlin (Android operator app), Python 3.11 (backend), TypeScript 5.6 (reviewer/admin web)  
**Primary Dependencies**: Android Room/local persistence, FastAPI, Pydantic v2, SQLAlchemy 2.x, Alembic, React 18, Vite, TanStack Query, React Router, Playwright  
**Storage**: On-device local registry/evidence/upload queue store, PostgreSQL 16 for centralized records and audit metadata, S3-compatible object storage for uploaded evidence  
**Testing**: Android unit and instrumentation tests, backend pytest contract/integration tests, web unit tests, Playwright reviewer/admin browser tests, acceptance validation against `AT-18..26`  
**Target Platform**: Android operator devices, Linux-hosted backend services, modern desktop browsers for reviewer/admin workflows  
**Project Type**: Mobile app + backend + browser-based review/admin application  
**Performance Goals**: Local operator match outcome within `500 ms p95`; reviewer list/detail retrieval and other browser-based status retrieval within `5 seconds p95`; upload success visible only after acknowledgement; failure states surfaced explicitly rather than silently retried or hidden  
**Constraints**: Matching must work without network communication; stale registry snapshots older than `24 hours` since the last successful sync default to unresolved unless superseded by approved policy; uploads use acknowledgement-only success semantics; encryption failures must block or explicitly flag insecure transport/storage; audit failures must preserve the underlying admin action outcome while surfacing `Not Successfully Audited`; default retention windows are `90 days` for violation/evidence data and `365 days` for audit data unless superseded by approved policy  
**Scale/Scope**: `UC-18..20` operator local-decision flows, `UC-21..23` evidence/upload/reviewer flows, `UC-24` data-protection controls, `UC-25` auditability controls, and `UC-26` retention/minimization controls across one mobile app, one shared backend, and one web review/admin surface

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `Code quality`: PASS. Responsibilities are separated into local matching,
  violation/evidence lifecycle, protection policy enforcement, audit services,
  and retention services so the batch remains readable and reviewable.
- `Testing rigor`: PASS. The design includes Android unit/instrumentation
  coverage, backend contract/integration coverage, browser tests, and
  acceptance-driven traceability to `AT-18..26`. The constitution's
  perception-evaluation requirement does not expand in this batch because the
  batch begins after recognition output is already available and does not
  change the OCR/model behavior itself.
- `UX consistency`: PASS. Operator, reviewer, and admin status flows preserve
  canonical terminology from `UC-18..26`, and release artifacts include copy
  review plus screenshots for changed user-visible states.
- `Repository context`: PASS. The plan is grounded in canonical
  `UC_Scenarios/UC-18.md` through `UC-26.md` and `AT/AT-18.md` through
  `AT-26.md`.
- `Non-functional requirements`: PASS. Latency, durability, explicit failure
  signaling, integrity, monitoring, and rollback expectations are stated
  concretely and carried into task coverage.
- `Governance`: PASS. No constitution exceptions are required for this batch.

**Post-Design Re-check**: PASS. `research.md`, `data-model.md`, the contracts
directory, `quickstart.md`, and `tasks.md` preserve the same design boundaries,
test expectations, and release-readiness obligations without introducing new
constitution conflicts.

## Project Structure

### Documentation (this feature)

```text
specs/001-remaining-uc-at/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── compliance-controls-contract.md
│   ├── local-enforcement-contract.md
│   └── reviewer-access-contract.md
└── tasks.md
```

### Source Code (repository root)

```text
mobile-app/
├── app/src/main/
├── app/src/test/
└── app/src/androidTest/

backend/
├── src/
│   ├── api/
│   │   ├── routes/
│   │   └── schemas/
│   ├── models/
│   ├── repositories/
│   ├── services/
│   └── lib/
└── tests/
    ├── contract/
    └── integration/

admin-web/
├── src/
│   ├── components/
│   ├── routes/
│   └── services/
└── tests/
    ├── e2e/
    └── unit/
```

**Structure Decision**: Use a three-surface implementation: `mobile-app/` for
offline operator workflows and local evidence/queue state, `backend/` for
uploaded-record ownership plus security, audit, and retention policies, and
`admin-web/` for reviewer/admin browser workflows. Contract boundaries remain
centered on local enforcement outcomes, reviewer access, and compliance-control
behavior rather than on speculative future workflows.

## Phase 0: Research Output Summary

See `research.md` for the decisions that define this batch's canonical
boundaries:

- canonical use case and acceptance artifacts remain the normative source
- `UC-18..22` are treated as operator/runtime plus upload-lifecycle behavior
- `UC-23..26` are treated as backend-owned reviewer and compliance workflows
- local matching uses canonical jurisdiction-aware normalization
- incomplete evidence is allowed only when clearly flagged through every stage
- upload success is defined strictly by acknowledgement
- encryption, audit, and retention policies are backend-authoritative with
  explicit surfaced failure states

## Phase 1: Design Output Summary

- `data-model.md` defines the lifecycle entities for snapshots, match
  decisions, potential violations, evidence bundles, queued uploads, uploaded
  violations, reviewer sessions, audit entries, and retention enforcement runs.
- `contracts/local-enforcement-contract.md` captures operator-side local match,
  violation creation, and queueing expectations.
- `contracts/reviewer-access-contract.md` captures authenticated reviewer
  access to uploaded violations and explicit incomplete-evidence presentation.
- `contracts/compliance-controls-contract.md` captures encryption, audit,
  retention, and minimization control behavior.
- `quickstart.md` provides the validation flow for acceptance-driven execution
  across operator, reviewer, and compliance scenarios.

## Operational Readiness

- **Monitoring and alerting**: Define monitoring and alert behavior for upload
  failures, reviewer retrieval failures, audit-write failures, encryption
  policy failures, and retention-enforcement failures before release readiness.
- **Performance and reliability checks**: Release readiness requires explicit
  validation of the `500 ms p95` local outcome target, the `5 seconds p95`
  reviewer/browser retrieval target, acknowledgement-only upload success, and
  observable failure states for degraded conditions.
- **Rollback plan**: High-risk releases in this batch must include a rollback
  path for local snapshot policy changes, backend upload/review API changes,
  audit persistence changes, and retention/minimization enforcement changes.
  Rollback must preserve prior active policy/data state, avoid partial
  destructive transitions, and identify which prior migration, configuration,
  or deploy artifact restores the last known safe version.
- **UX release artifacts**: User-facing releases must include updated copy
  review notes and screenshots for operator, reviewer, and admin status flows
  so constitution UX evidence is preserved.

## Complexity Tracking

No constitution violations or justified exceptions were identified.
