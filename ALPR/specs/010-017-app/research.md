# Phase 0 Research: US-10 to US-17 (UC-10..17)

## Decision 1: Canonical behavior source for implementation
- Decision: Treat `UC_Scenarios/UC-10.md` through `UC-17.md` and `AT/AT-10.md` through `AT-17.md` as normative behavior and acceptance source.
- Rationale: Constitution requires UC/AT canonical alignment for existing workflows.
- Alternatives considered: Using prior combined spec-only clarifications; rejected because it introduces policy not present in UC/AT.

## Decision 2: Mobile platform for US-10 in this batch
- Decision: Android-only availability for operator app.
- Rationale: Current feature scope and accepted story wording constrain US-10 to Android in this batch.
- Alternatives considered: Android+iOS in same batch; rejected as out of current scope.

## Decision 3: Session start and scanning architecture (US-11/12/13)
- Decision: Foreground camera pipeline with single-tap startup gate checks (permissions/camera/engine) and continuous hands-free processing loop.
- Rationale: Directly matches UC-11 startup flow and UC-12/13 continuous automatic scanning behavior.
- Alternatives considered: Background scanning with screen off; rejected due OS camera lifecycle constraints and non-foreground UC behavior.

## Decision 4: Stabilization and ambiguity strategy (US-14/15)
- Decision: Multi-frame stabilization before final read; ambiguity resolved by confidence + jurisdiction constraints with deterministic tie-break.
- Rationale: Matches UC-14 and UC-15 extension handling and AT validation expectations.
- Alternatives considered: Single-frame commit; rejected due higher motion-induced misread risk.

## Decision 5: Offline matching behavior (US-16)
- Decision: Recognition/matching performed on-device using local snapshots; when offline, queue events/evidence for deferred upload.
- Rationale: UC-16 main and extension flows require enforcement continuity without live network.
- Alternatives considered: Cloud-only matching; rejected because it fails offline enforcement requirement.

## Decision 6: Sync update consistency model (US-17)
- Decision: Apply local data update only after full successful retrieval+validation of both registry and constraints; reject partial activation.
- Rationale: UC-17 extension 5a requires no partial update and consistent local state.
- Alternatives considered: Incremental apply on partial retrieval; rejected due mixed-version risk.

## Decision 7: Validation strategy
- Decision: Use AT suites (`AT-10..17`) as acceptance gate and maintain explicit mapping from FR set to each UC.
- Rationale: Keeps implementation measurable and constitution-compliant for tested perception pipelines and UX consistency.
- Alternatives considered: Ad hoc manual validation only; rejected due weak regression protection.
