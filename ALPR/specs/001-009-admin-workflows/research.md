# Research: Admin Portal Registry Operations

## Decision 1: Keep this batch scoped to admin web workflows plus backend ownership

- **Decision**: Implement the current batch as a React admin web application
  backed by one FastAPI REST service, and defer any Android/operator client
  implementation to a later feature batch.
- **Rationale**: `UC-01.md` through `UC-09.md` define admin login, registry,
  review, rule, role, audit, and export workflows only. Preserving that scope
  keeps the plan traceable to the validated specification while still allowing
  the backend to publish stable registry, rules, and history resources for
  future operator/mobile consumption.
- **Alternatives considered**:
  - Implement admin and operator clients together now: exceeds the validated
    use-case scope and weakens traceability from spec to plan.
  - Server-rendered admin pages only: simpler, but weaker for upload review,
    audit inspection, and export-status UX.

## Decision 2: Use PostgreSQL as the system of record

- **Decision**: Store users, roles, registry data, rule sets, audit logs,
  registry versions, enforcement records, and export job state in PostgreSQL
  16.
- **Rationale**: The feature needs strong transactions, append-only
  auditability, versioned registry history, and relational integrity across
  jurisdictions, uploads, rules, and exports.
- **Alternatives considered**:
  - Document database: weaker transactional guarantees for versioned registry
    and audit workflows.
  - Flat files only: not workable for filtered querying, role management, or
    audit reconstruction.

## Decision 3: Use S3-compatible object storage for upload and export artifacts

- **Decision**: Persist raw upload files, generated error reports, and export
  files in S3-compatible object storage with signed-download access.
- **Rationale**: Uploads and exports are binary artifacts with limited
  retention windows and secure access requirements. Object storage fits better
  than database blobs for lifecycle and re-download behavior.
- **Alternatives considered**:
  - Database blobs: increases database load and backup volume for large files.
  - Local filesystem only: harder to secure and operate in multi-instance
    deployments.

## Decision 4: Use persisted background jobs for long-running workflows

- **Decision**: Model large exports and staged registry processing as persisted
  jobs owned by the backend.
- **Rationale**: The spec requires queued export behavior, retry visibility,
  and unknown-status recovery without silent data loss. Persisted jobs keep the
  state auditable and recoverable.
- **Alternatives considered**:
  - Pure in-process tasks: state is fragile across restarts.
  - External queue-first architecture: adds infrastructure complexity too early
    for this scope.

## Decision 5: Keep contracts REST-first and OpenAPI-defined

- **Decision**: Define one OpenAPI contract for the admin portal API, and keep
  registry/version/rule resources stable enough to support future mobile or
  operator contract extensions in later batches.
- **Rationale**: The current workflows are resource-oriented and map cleanly to
  REST: uploads, records, rules, users, audit entries, versions, and export
  jobs. Contract-first design gives Codex concrete interfaces before tasks
  begin without prematurely freezing mobile endpoints that are not yet backed
  by user stories.
- **Alternatives considered**:
  - GraphQL: flexible, but unnecessary for the bounded workflows.
  - Ad hoc JSON interfaces: weaker traceability and slower coordination.

## Decision 6: Enforce all business policy in backend services

- **Decision**: Treat admin-web validation as advisory and backend validation
  as authoritative for auth, registry, rules, roles, redaction, and export
  policy.
- **Rationale**: Nearly every use case contains privileged actions, audit
  requirements, and integrity rules that must hold regardless of client
  behavior.
- **Alternatives considered**:
  - Client-heavy validation: too risky for privileged workflows.
  - Database-only enforcement: insufficient for workflow-level policies like
    review, redaction messaging, and queued export UX.

## Decision 7: Use append-only audit and version records

- **Decision**: Keep audit entries immutable and treat registry versions as
  committed snapshots plus summarized diffs.
- **Rationale**: The spec requires reconstruction of who changed what, safe
  review of history, and explicit behavior when commits fail or become
  unknown.
- **Alternatives considered**:
  - Mutable history rows: breaks auditability.
  - Diff-only versioning with no committed version rows: harder to validate and
    recover.

## Decision 8: Use layered testing across backend and admin web

- **Decision**: Combine backend unit, integration, and contract tests with
  admin-web unit and Playwright tests.
- **Rationale**: This batch only implements browser-facing admin workflows and
  backend policy. Coverage must validate API behavior, transactional integrity,
  redaction rules, and admin UX.
- **Alternatives considered**:
  - API tests only: misses core UX and role-gated workflow behavior.
  - E2E-only coverage: too slow and too coarse for policy-heavy admin flows.

## Decision 9: Delegate password reset to the existing auth provider

- **Decision**: Satisfy the login workflow's password-reset entry point by
  linking the admin UI to an external identity-provider or hosted reset flow,
  then return the user to the login page after reset completion.
- **Rationale**: The current batch requires the entry point from the login
  experience, but it does not define first-party reset administration, token
  issuance, or credential lifecycle APIs. Delegating reset keeps the contract
  aligned with the current scope.
- **Alternatives considered**:
  - Build first-party reset APIs now: expands auth scope beyond the validated
    batch.
  - Omit password reset entirely: conflicts with the current login functional
    requirement.

## Decision 10: Document monitoring, alerting, and rollback at plan level

- **Decision**: Treat login failure anomalies, upload commit failures,
  unknown-status uploads, audit/version query failures, and export job failures
  as explicitly monitored release-readiness signals, and require rollback notes
  for high-risk releases.
- **Rationale**: The constitution requires monitoring, alerting, and rollback
  plans for reliability-sensitive work. The current batch is admin-only, but it
  still includes privileged writes, versioned state, and background export
  processing that need operational recovery guidance.
- **Alternatives considered**:
  - Leave these as implicit implementation concerns: weaker compliance with the
    constitution.
  - Push all operational guidance to tasks only: too late for architecture
    review.
