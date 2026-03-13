# Phase 0 Research: ALPR System Workflows (UC-01 to UC-26)

## Part I - Admin Portal Workflows (UC-01 to UC-09)


### Decision 1: Keep this batch scoped to admin web workflows plus backend ownership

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

### Decision 2: Use PostgreSQL as the system of record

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

### Decision 3: Use S3-compatible object storage for upload and export artifacts

- **Decision**: Persist raw upload files, generated error reports, and export
  files in S3-compatible object storage with signed-download access.
- **Rationale**: Uploads and exports are binary artifacts with limited
  retention windows and secure access requirements. Object storage fits better
  than database blobs for lifecycle and re-download behavior.
- **Alternatives considered**:
  - Database blobs: increases database load and backup volume for large files.
  - Local filesystem only: harder to secure and operate in multi-instance
    deployments.

### Decision 4: Use persisted background jobs for long-running workflows

- **Decision**: Model large exports and staged registry processing as persisted
  jobs owned by the backend.
- **Rationale**: The spec requires queued export behavior, retry visibility,
  and unknown-status recovery without silent data loss. Persisted jobs keep the
  state auditable and recoverable.
- **Alternatives considered**:
  - Pure in-process tasks: state is fragile across restarts.
  - External queue-first architecture: adds infrastructure complexity too early
    for this scope.

### Decision 5: Keep contracts REST-first and OpenAPI-defined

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

### Decision 6: Enforce all business policy in backend services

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

### Decision 7: Use append-only audit and version records

- **Decision**: Keep audit entries immutable and treat registry versions as
  committed snapshots plus summarized diffs.
- **Rationale**: The spec requires reconstruction of who changed what, safe
  review of history, and explicit behavior when commits fail or become
  unknown.
- **Alternatives considered**:
  - Mutable history rows: breaks auditability.
  - Diff-only versioning with no committed version rows: harder to validate and
    recover.

### Decision 8: Use layered testing across backend and admin web

- **Decision**: Combine backend unit, integration, and contract tests with
  admin-web unit and Playwright tests.
- **Rationale**: This batch only implements browser-facing admin workflows and
  backend policy. Coverage must validate API behavior, transactional integrity,
  redaction rules, and admin UX.
- **Alternatives considered**:
  - API tests only: misses core UX and role-gated workflow behavior.
  - E2E-only coverage: too slow and too coarse for policy-heavy admin flows.

### Decision 9: Delegate password reset to the existing auth provider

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

### Decision 10: Document monitoring, alerting, and rollback at plan level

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

## Part II - Operator Workflows (UC-10 to UC-17)


### Decision 1: Canonical behavior source for implementation
- Decision: Treat `Automated-License-Plate-Recognition/UC_Scenarios/UC-10.md` through `UC-17.md` and `Automated-License-Plate-Recognition/AT/AT-10.md` through `AT-17.md` as normative behavior and acceptance source.
- Rationale: Constitution requires UC/AT canonical alignment for existing workflows.
- Alternatives considered: Using prior combined spec-only clarifications; rejected because it introduces policy not present in UC/AT.

### Decision 2: Mobile platform for US-10 in this batch
- Decision: Android-only availability for operator app.
- Rationale: Current feature scope and accepted story wording constrain US-10 to Android in this batch.
- Alternatives considered: Android+iOS in same batch; rejected as out of current scope.

### Decision 3: Session start and scanning architecture (US-11/12/13)
- Decision: Foreground camera pipeline with single-tap startup gate checks (permissions/camera/engine) and continuous hands-free processing loop.
- Rationale: Directly matches UC-11 startup flow and UC-12/13 continuous automatic scanning behavior.
- Alternatives considered: Background scanning with screen off; rejected due OS camera lifecycle constraints and non-foreground UC behavior.

### Decision 4: Stabilization and ambiguity strategy (US-14/15)
- Decision: Multi-frame stabilization before final read; ambiguity resolved by confidence + jurisdiction constraints with deterministic tie-break.
- Rationale: Matches UC-14 and UC-15 extension handling and AT validation expectations.
- Alternatives considered: Single-frame commit; rejected due higher motion-induced misread risk.

### Decision 5: Offline matching behavior (US-16)
- Decision: Recognition/matching performed on-device using local snapshots; when offline, queue events/evidence for deferred upload.
- Rationale: UC-16 main and extension flows require enforcement continuity without live network.
- Alternatives considered: Cloud-only matching; rejected because it fails offline enforcement requirement.

### Decision 6: Sync update consistency model (US-17)
- Decision: Apply local data update only after full successful retrieval+validation of both registry and constraints; reject partial activation.
- Rationale: UC-17 extension 5a requires no partial update and consistent local state.
- Alternatives considered: Incremental apply on partial retrieval; rejected due mixed-version risk.

### Decision 7: Validation strategy
- Decision: Use AT suites (`AT-10..17`) as acceptance gate and maintain explicit mapping from FR set to each UC.
- Rationale: Keeps implementation measurable and constitution-compliant for tested perception pipelines and UX consistency.
- Alternatives considered: Ad hoc manual validation only; rejected due weak regression protection.

## Part III - Local Enforcement and Compliance (UC-18 to UC-26)


### Decision 1: Canonical behavior source for implementation

- **Decision**: Treat `Automated-License-Plate-Recognition/UC_Scenarios/UC-18.md` through `UC-26.md` and
  `Automated-License-Plate-Recognition/AT/AT-18.md` through `AT-26.md` as the normative behavior and acceptance
  source for this batch.
- **Rationale**: The constitution requires canonical alignment for existing
  workflows, and this batch extends already-defined operator/reviewer/compliance
  flows rather than inventing new user journeys.
- **Alternatives considered**:
  - Using only the combined feature spec as the source of truth: rejected
    because it weakens direct traceability back to UC/AT artifacts.

### Decision 2: Runtime scope across client and service boundaries

- **Decision**: Treat `UC-18..22` as Android operator runtime workflows and
  `UC-23..26` as backend-owned uploaded-record, reviewer-access, and compliance
  workflows with browser-facing review/admin surfaces.
- **Rationale**: The use cases naturally split between on-device post-recognition
  decisions and centralized record access/governance behavior.
- **Alternatives considered**:
  - Modeling the entire batch as mobile-only behavior: rejected because reviewer
    access and retention/audit controls are inherently centralized.
  - Modeling the entire batch as backend-only behavior: rejected because local
    matching and queueing are explicitly offline-capable operator workflows.

### Decision 3: Local matching rule for UC-18

- **Decision**: Perform local matching on normalized canonical plate values
  using the same jurisdiction-aware normalization rules for recognized plate
  outputs and local registry entries.
- **Rationale**: This preserves consistency with prior registry normalization
  work and reduces false mismatches caused by formatting variation.
- **Alternatives considered**:
  - Exact string match only: rejected because formatting differences would
    create avoidable false negatives.
  - Exact-then-fallback matching: rejected because one canonical comparison rule
    is simpler and more auditable.

### Decision 4: Handling incomplete evidence records

- **Decision**: Allow a violation record with missing evidence to continue
  through storage, upload, and reviewer access, but require the missing
  evidence state to remain explicit at every stage.
- **Rationale**: The use cases and accepted clarification prefer operational
  continuity while preventing reviewers or operators from mistaking incomplete
  records for complete ones.
- **Alternatives considered**:
  - Block upload until evidence is complete: rejected because it risks losing
    otherwise valid enforcement records.
  - Discard incomplete records entirely: rejected because it destroys useful
    traceability and violates the accepted clarification.

### Decision 5: Upload acknowledgement and queue-state semantics

- **Decision**: Treat backend acknowledgement as the only success boundary for
  violation upload; until then, records remain explicitly pending or failed.
- **Rationale**: `UC-22` and `AT-22` require no false success states and clear
  recovery after interrupted or rejected uploads.
- **Alternatives considered**:
  - Mark records uploaded once transmission starts: rejected because it creates
    false success during interrupted transfers.
  - Silent retry without visible pending/failed state: rejected because it
    weakens operator and reviewer traceability.

### Decision 6: Reviewer access scope for UC-23

- **Decision**: Limit reviewer behavior in this batch to authenticated,
  authorized viewing of uploaded violations and available supporting evidence.
- **Rationale**: `UC-23` focuses on access and visibility for ticketing review,
  but does not define downstream reviewer decision submission or ticket issuance
  state changes.
- **Alternatives considered**:
  - Add reviewer decision/approval workflow now: rejected as outside the
    validated use-case boundary.
  - Restrict reviewer access to metadata only: rejected because the use case
    explicitly requires evidence visibility where available.

### Decision 7: Ownership of encryption, audit, and retention controls

- **Decision**: Treat encryption, audit logging, and retention/minimization as
  backend-authoritative policies, while client applications surface explicit
  failure or degraded states when those guarantees cannot be satisfied.
- **Rationale**: These controls must be enforced consistently regardless of
  client behavior, but the user-facing workflows still require accurate status
  communication.
- **Alternatives considered**:
  - Client-only enforcement: rejected because it is too weak for compliance.
  - Pure infrastructure-only enforcement with no surfaced failure state:
    rejected because it conflicts with the spec's explicit UX and auditability
    expectations.

### Decision 8: Validation strategy

- **Decision**: Use `AT-18..26` as the acceptance gate and maintain explicit
  traceability from functional requirements to local decision, upload, review,
  and compliance flows.
- **Rationale**: This keeps the implementation measurable and aligned with the
  validated specification and constitution.
- **Alternatives considered**:
  - Manual validation only: rejected due weak regression protection.
  - Contract-only validation: rejected because it would miss critical user-flow
    and policy-enforcement behavior.
