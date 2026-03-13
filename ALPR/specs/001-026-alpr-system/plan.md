# Implementation Plan: ALPR System Workflows (UC-01 to UC-26)

**Note**: This consolidated implementation plan preserves the authored planning content from the three workflow ranges while presenting one system-level planning artifact.

## Part I - Admin Portal Workflows (UC-01 to UC-09)


**Branch**: `001-026-alpr-system` | **Date**: `2026-03-11` | **Spec**: `spec.md`
**Input**: Feature specification from `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md`

### Summary

Deliver the admin side of the ALPR operations platform as a web-based UI plus a
shared backend that owns authentication, registry uploads, jurisdiction rules,
role management, audit history, enforcement-data review, and exports.
PostgreSQL remains the system of record, object storage holds upload and export
artifacts, and long-running export or staged-processing work runs through
persisted jobs so admin workflows stay traceable and recoverable. The backend
must also preserve versioned registry and rule resources that a future Android
operator client can consume in a later feature batch, but no Android client or
mobile sync implementation is in scope for this plan.

### Technical Context

**Language/Version**: Python 3.11 (backend), TypeScript 5.6 (admin web)  
**Primary Dependencies**: FastAPI, Pydantic v2, SQLAlchemy 2.x, Alembic, React 18, Vite, TanStack Query, React Router, Playwright  
**Storage**: PostgreSQL 16 for primary data, S3-compatible object storage for staged upload files and generated exports  
**Testing**: pytest, pytest-asyncio, httpx contract/integration tests, Vitest, Playwright  
**Target Platform**: Linux-hosted backend and modern desktop browsers for Admin users  
**Project Type**: Web admin platform with a shared backend prepared for future operator/mobile integration  
**Performance Goals**: admin login, registry/enforcement lists, audit history, and version-history pages return success or safe failure within 5 seconds p95; supported 10,000-row upload reaches review summary within 30 seconds; exports over 5,000 rows or exceeding 5 seconds of synchronous generation queue immediately and expose status without blocking the UI  
**Constraints**: RBAC enforcement on every admin route; no partial commits for registry/rule/role changes; append-only audit/version history; upload cap of 10,000 rows; export files retained for 24 hours; restricted fields must be redacted rather than leaked; invalid-credential failures are escalated at 5 or more failures for the same user account or source within 15 minutes; upload header aliases and format-rule tokens are limited to the vocabularies defined in the spec; the login screen links to an external auth-managed password-reset flow rather than implementing first-party reset APIs in this batch; backend resources for registry versions and jurisdiction rules must remain stable enough for future operator/mobile consumption  
**Scale/Scope**: low-concurrency admin portal, jurisdiction-scoped registry/version state, tens of thousands of enforcement records per filtered query window, and background export/staged-processing jobs

### Constitution Check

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
- `Repository context`: PASS. The plan is grounded in `Automated-License-Plate-Recognition/UC_Scenarios/UC-XX.md`
  and `Automated-License-Plate-Recognition/AT/AT-XX.md` as required by the constitution.
- `Non-functional requirements`: PASS. Latency, integrity, retry, audit, and
  redaction expectations are explicitly carried from the validated spec.
  Monitoring, alerting, and rollback expectations are documented below. Future
  mobile/operator integration is preserved only as a backend-compatibility
  consideration, not as current implementation scope.
- `Governance`: PASS. No constitution exceptions are required for this design.

**Post-Design Re-check**: PASS. `research.md`, `data-model.md`,
`contracts/admin-portal-api.openapi.yaml`, and `quickstart.md` preserve the
same gates and do not introduce new violations.

### Project Structure

#### Documentation (this feature)

```text
Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── admin-portal-api.openapi.yaml
└── tasks.md
```

#### Source Code (repository root)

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

### Operational Readiness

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

### Complexity Tracking

No constitution violations or justified exceptions were identified.

## Part II - Operator Workflows (UC-10 to UC-17)


**Branch**: `001-026-alpr-system` | **Date**: 2026-03-12 | **Spec**: `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md`
**Input**: Feature specification from `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md`

### Summary

Align US-10 through US-17 with canonical `UC-10..17` and `AT-10..17`, then define a concrete implementation design for Android operator workflows: app access/startup, hands-free scanning, stable recognition, ambiguity handling, on-device matching for offline operation, and cloud synchronization of registry/constraints.

### Technical Context

**Language/Version**: Kotlin (Android 10+) for mobile client; Python 3.11 for backend sync/data services  
**Primary Dependencies**: Android CameraX, on-device OCR/ALPR inference stack (TFLite/ML runtime), local SQLite/Room cache, FastAPI backend services  
**Storage**: On-device local snapshot store (registry + constraints), local queued event store, backend PostgreSQL  
**Testing**: Android instrumentation + unit tests, backend pytest, acceptance verification against `AT-10..17`, fixed perception fixtures, repeatable evaluation report with thresholded metrics  
**Target Platform**: Android operator devices; cloud backend services  
**Project Type**: Mobile app + backend service integration  
**Performance Goals**: Single-tap scan start <=2.0s P95; continuous foreground scanning with stable recognition; offline match decisions <=500ms P95 without network round-trip  
**Constraints**: Must preserve UC/AT-defined behavior; on-device operation when offline; no partial sync activation for registry/constraints datasets; deterministic tie-break behavior; atomic registry/constraints activation  
**Scale/Scope**: US-10..US-17 operator workflows, UC/AT conformance for 8 use cases

### Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Code quality: PASS. Planned components are separated by workflow domain (startup, scanning, recognition, matching, sync) to keep coupling low.
- Testing rigor: PASS. Plan explicitly traces to `AT-10..17` and includes unit/integration/acceptance validation paths.
- Testing rigor: PASS. Plan includes fixed perception fixtures, repeatable evaluation reporting, and thresholded metric checks for perception-affecting behavior.
- UX consistency: PASS. Operator-facing flows retain UC-defined terminology and failure messaging patterns.
- Repository context: PASS. Canonical `Automated-License-Plate-Recognition/UC_Scenarios/UC-XX.md` and `Automated-License-Plate-Recognition/AT/AT-XX.md` are the source context for this plan.
- Non-functional requirements: PASS. Performance/reliability/integrity constraints are stated in technical context and tested through acceptance suites.
- Non-functional requirements: PASS. Numeric latency targets, retry/backoff expectations, and local consistency protections are captured and testable.
- Governance: PASS. No constitutional exceptions required.

### Project Structure

#### Documentation (this feature)

```text
Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── mobile-scan-session-contract.md
│   └── cloud-sync-contract.md
└── tasks.md  # generated later by /speckit.tasks
```

#### Source Code (repository root)

```text
ALPR/
├── backend/
│   ├── src/
│   └── tests/
└── mobile-app/              # to be introduced for operator workflows
    ├── app/src/main/
    ├── app/src/test/
    └── app/src/androidTest/
```

**Structure Decision**: Mobile + backend structure. Operator behavior in UC-10..17 requires Android runtime components (camera, foreground scanning, local cache) plus backend sync sources for registry/constraint snapshots.

### Phase 0: Research Output Summary

See `research.md` for decisions resolving technical choices for Android platform targeting, on-device matching, sync update atomicity, and acceptance-test-driven conformance.

### Phase 1: Design Output Summary

- Data model defined in `data-model.md`.
- Contracts defined in `contracts/mobile-scan-session-contract.md` and `contracts/cloud-sync-contract.md`.
- Validation and execution guidance in `quickstart.md`.

### Evaluation and Audit Requirements

- Perception-affecting changes MUST run against fixed image/video fixtures and
  produce repeatable evaluation outputs.
- Evaluation report MUST include dataset/model version identifiers and
  pass/fail thresholds for key metrics relevant to changed behavior.
- Decision-critical events MUST include sufficient metadata to reconstruct
  enforcement outcomes during audit and incident review.

### Post-Design Constitution Check

- Code quality: PASS (design boundaries are explicit).
- Testing rigor: PASS (direct traceability to `AT-10..17` retained).
- UX consistency: PASS (no behavior invented beyond UC flows).
- Repository context: PASS (UC/AT canon referenced in every artifact).
- Non-functional requirements: PASS (latency/continuity/offline consistency constraints covered).
- Non-functional requirements: PASS (numeric targets, retry policies, and consistency safeguards remain aligned with spec FR/NFR/SC targets).
- Governance: PASS (no exceptions introduced).

### Complexity Tracking

No constitutional violations or exception justifications required.

## Part III - Local Enforcement and Compliance (UC-18 to UC-26)


**Branch**: `001-026-alpr-system` | **Date**: `2026-03-13` | **Spec**: `spec.md`
**Input**: Feature specification from `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md`

### Summary

Deliver the remaining ALPR batch covering local operator enforcement outcomes,
violation evidence capture and upload, reviewer access to uploaded violations,
data-protection controls, administrative auditability, and retention/minimization
enforcement. The implementation spans an Android operator client, a Python
backend, and a React-based reviewer/admin web surface. Local matching and queue
durability stay device-resident for offline operation, while reviewer access,
encryption policy enforcement, audit persistence, and retention controls remain
backend-authoritative and traceable to canonical `UC-18..26` and `AT-18..26`.

### Technical Context

**Language/Version**: Kotlin (Android operator app), Python 3.11 (backend), TypeScript 5.6 (reviewer/admin web)  
**Primary Dependencies**: Android Room/local persistence, FastAPI, Pydantic v2, SQLAlchemy 2.x, Alembic, React 18, Vite, TanStack Query, React Router, Playwright  
**Storage**: On-device local registry/evidence/upload queue store, PostgreSQL 16 for centralized records and audit metadata, S3-compatible object storage for uploaded evidence  
**Testing**: Android unit and instrumentation tests, backend pytest contract/integration tests, web unit tests, Playwright reviewer/admin browser tests, acceptance validation against `AT-18..26`  
**Target Platform**: Android operator devices, Linux-hosted backend services, modern desktop browsers for reviewer/admin workflows  
**Project Type**: Mobile app + backend + browser-based review/admin application  
**Performance Goals**: Local operator match outcome within `500 ms p95`; reviewer list/detail retrieval and other browser-based status retrieval within `5 seconds p95`; upload success visible only after acknowledgement; failure states surfaced explicitly rather than silently retried or hidden  
**Constraints**: Matching must work without network communication; stale registry snapshots older than `24 hours` since the last successful sync default to unresolved unless superseded by approved policy; uploads use acknowledgement-only success semantics; encryption failures must block or explicitly flag insecure transport/storage; audit failures must preserve the underlying admin action outcome while surfacing `Not Successfully Audited`; default retention windows are `90 days` for violation/evidence data and `365 days` for audit data unless superseded by approved policy  
**Scale/Scope**: `UC-18..20` operator local-decision flows, `UC-21..23` evidence/upload/reviewer flows, `UC-24` data-protection controls, `UC-25` auditability controls, and `UC-26` retention/minimization controls across one mobile app, one shared backend, and one web review/admin surface

### Constitution Check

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
  `Automated-License-Plate-Recognition/UC_Scenarios/UC-18.md` through `UC-26.md` and `Automated-License-Plate-Recognition/AT/AT-18.md` through
  `AT-26.md`.
- `Non-functional requirements`: PASS. Latency, durability, explicit failure
  signaling, integrity, monitoring, and rollback expectations are stated
  concretely and carried into task coverage.
- `Governance`: PASS. No constitution exceptions are required for this batch.

**Post-Design Re-check**: PASS. `research.md`, `data-model.md`, the contracts
directory, `quickstart.md`, and `tasks.md` preserve the same design boundaries,
test expectations, and release-readiness obligations without introducing new
constitution conflicts.

### Project Structure

#### Documentation (this feature)

```text
Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/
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

#### Source Code (repository root)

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

### Phase 0: Research Output Summary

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

### Phase 1: Design Output Summary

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

### Operational Readiness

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

### Complexity Tracking

No constitution violations or justified exceptions were identified.
