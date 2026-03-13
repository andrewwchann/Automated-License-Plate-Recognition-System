# Phase 0 Research: UC-18 to UC-26 (Local Enforcement, Review, and Compliance)

## Decision 1: Canonical behavior source for implementation

- **Decision**: Treat `UC_Scenarios/UC-18.md` through `UC-26.md` and
  `AT/AT-18.md` through `AT-26.md` as the normative behavior and acceptance
  source for this batch.
- **Rationale**: The constitution requires canonical alignment for existing
  workflows, and this batch extends already-defined operator/reviewer/compliance
  flows rather than inventing new user journeys.
- **Alternatives considered**:
  - Using only the combined feature spec as the source of truth: rejected
    because it weakens direct traceability back to UC/AT artifacts.

## Decision 2: Runtime scope across client and service boundaries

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

## Decision 3: Local matching rule for UC-18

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

## Decision 4: Handling incomplete evidence records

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

## Decision 5: Upload acknowledgement and queue-state semantics

- **Decision**: Treat backend acknowledgement as the only success boundary for
  violation upload; until then, records remain explicitly pending or failed.
- **Rationale**: `UC-22` and `AT-22` require no false success states and clear
  recovery after interrupted or rejected uploads.
- **Alternatives considered**:
  - Mark records uploaded once transmission starts: rejected because it creates
    false success during interrupted transfers.
  - Silent retry without visible pending/failed state: rejected because it
    weakens operator and reviewer traceability.

## Decision 6: Reviewer access scope for UC-23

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

## Decision 7: Ownership of encryption, audit, and retention controls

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

## Decision 8: Validation strategy

- **Decision**: Use `AT-18..26` as the acceptance gate and maintain explicit
  traceability from functional requirements to local decision, upload, review,
  and compliance flows.
- **Rationale**: This keeps the implementation measurable and aligned with the
  validated specification and constitution.
- **Alternatives considered**:
  - Manual validation only: rejected due weak regression protection.
  - Contract-only validation: rejected because it would miss critical user-flow
    and policy-enforcement behavior.
