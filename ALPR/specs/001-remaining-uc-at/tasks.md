# Tasks: UC-18 to UC-26 Local Enforcement and Compliance Batch

**Input**: Design documents from `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/001-remaining-uc-at/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Tests are required for every user story in this batch because the
plan and constitution require acceptance-driven validation across operator,
reviewer, and compliance flows.

**Organization**: Tasks are grouped by user story so each workflow can be
implemented, validated, and reviewed independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete tasks)
- **[Story]**: User story label (`[US1]` ... `[US5]`) for story-phase tasks
- **[ID]**: Sequential task IDs use `T###` and may use a letter suffix when an
  inserted task must preserve the surrounding execution order (for example,
  `T026a`)
- Every task includes an exact file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the planned mobile, backend, and web workspace skeleton
for this feature batch.

- [ ] T001 Create the Android operator project skeleton in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/`
- [ ] T002 [P] Create the backend Python project manifest and package skeleton in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/pyproject.toml` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/`
- [ ] T003 [P] Create the reviewer/admin web workspace manifest and app skeleton in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/package.json` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/src/`
- [ ] T004 [P] Configure shared environment templates for mobile, backend, and web in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/.env.example`, `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/.env.example`, and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/.env.example`
- [ ] T005 [P] Configure Android, backend, and web test tooling in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/build.gradle.kts`, `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/pytest.ini`, and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/playwright.config.ts`
- [ ] T006 Create local development and service wiring notes in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/README.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build the shared data, auth, storage, and contract foundations
required by all user stories.

**⚠️ CRITICAL**: No user story work should start until this phase is complete.

- [ ] T007 Create the backend application bootstrap and router registry in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/app.py`
- [ ] T008 [P] Create backend configuration, encryption, and storage wiring in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/lib/settings.py` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/lib/object_storage.py`
- [ ] T009 [P] Create the backend persistence base and initial migration scaffold in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/lib/db.py` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/alembic/versions/0001_local_enforcement_foundation.py`
- [ ] T010 [P] Create shared mobile domain models for recognized inputs, match decisions, and queued violations in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/domain/RecognizedPlateInput.kt`, `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/domain/MatchDecision.kt`, and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/domain/PotentialViolationRecord.kt`
- [ ] T011 [P] Create shared mobile local storage for registry snapshots, evidence bundles, and upload queue state in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/data/local/AlprDatabase.kt`
- [ ] T012 [P] Create backend auth and reviewer-session primitives in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/models/reviewer_access_session.py` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/services/auth_service.py`
- [ ] T013 Create shared audit and retention policy infrastructure in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/models/audit_entry.py`, `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/models/retention_policy_rule.py`, and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/services/audit_service.py`
- [ ] T014 [P] Create the shared web app shell, authenticated route guard, and API client in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/src/main.tsx`, `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/src/routes/index.tsx`, and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/src/services/apiClient.ts`

**Checkpoint**: Foundation complete; user stories can proceed in priority order.

---

## Phase 3: User Story 1 - Local Match and Operator Outcome (Priority: P1) 🎯 MVP

**Goal**: Deliver on-device canonical matching, authorized indication, stale or invalid snapshot safeguards, and unauthorized-only violation creation.

**Independent Test**: A recognized plate can be resolved to `authorized`,
`unauthorized`, or `unresolved` from local data alone, with no false
authorized indication and no violation creation from unresolved states.

### Tests for User Story 1

- [ ] T015 [P] [US1] Add mobile unit tests for canonical normalization and local match outcomes in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/matching/CanonicalLocalMatchTest.kt`
- [ ] T016 [P] [US1] Add mobile integration tests for missing, corrupted, and stale snapshot handling in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/matching/SnapshotAvailabilityPolicyTest.kt`
- [ ] T017 [P] [US1] Add mobile UI tests for authorized indication and unresolved-status rendering in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/ui/AuthorizedIndicatorTest.kt`

### Implementation for User Story 1

- [ ] T018 [P] [US1] Implement jurisdiction-aware normalization and local registry lookup in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/matching/LocalMatchingService.kt`
- [ ] T019 [P] [US1] Implement snapshot freshness and unresolved-state policy in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/matching/SnapshotAvailabilityPolicy.kt`
- [ ] T020 [US1] Implement authorized indication state publisher and operator-visible status rendering in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/scan/AuthorizedStatePresenter.kt` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/scan/ScanResultBanner.kt`
- [ ] T021 [US1] Implement unauthorized-only potential violation creation gate in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/enforcement/ViolationDecisionCoordinator.kt`

**Checkpoint**: User Story 1 is independently functional and can serve as the MVP increment.

---

## Phase 4: User Story 2 - Evidence Capture, Queueing, and Reviewer Access (Priority: P1)

**Goal**: Deliver violation evidence capture, incomplete-evidence flagging,
offline queueing with acknowledgement-only success, and reviewer access to
uploaded violations.

**Independent Test**: An unauthorized violation can be stored with complete or
incomplete evidence, queued and uploaded without false success, and later
retrieved by an authorized reviewer with the correct completeness state.

### Tests for User Story 2

- [ ] T022 [P] [US2] Add mobile integration tests for evidence capture and incomplete-evidence flagging in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/evidence/ViolationEvidenceCaptureTest.kt`
- [ ] T023 [P] [US2] Add mobile integration tests for queued upload retry and acknowledgement-only success in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/upload/QueuedViolationUploadFlowTest.kt`
- [ ] T024 [P] [US2] Add backend contract tests for uploaded violation review payloads in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/tests/contract/test_reviewer_violation_access_contract.py`
- [ ] T025 [P] [US2] Add backend integration tests for reviewer authentication, authorization, empty-state, and incomplete-evidence display in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_reviewer_violation_access.py`
- [ ] T026 [P] [US2] Add web UI tests for reviewer list/detail states and incomplete-evidence rendering in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/tests/unit/reviewer-violations-page.test.tsx`
- [ ] T026a [P] [US2] Add web performance validation for reviewer list/detail retrieval against the 5-second p95 target in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/tests/e2e/reviewer-violations-performance.spec.ts`

### Implementation for User Story 2

- [ ] T027 [P] [US2] Implement evidence capture and bundle persistence in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/evidence/ViolationEvidenceService.kt`
- [ ] T028 [P] [US2] Implement durable queue state transitions and upload acknowledgement handling in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/upload/ViolationUploadQueueManager.kt`
- [ ] T029 [P] [US2] Implement backend uploaded-violation and evidence models in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/models/uploaded_violation_record.py` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/models/violation_evidence_bundle.py`
- [ ] T030 [P] [US2] Implement reviewer retrieval service and access policy in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/services/reviewer_violation_service.py`
- [ ] T031 [US2] Implement reviewer access routes and payload schemas in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/api/routes/reviewer_violations.py` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/api/schemas/reviewer_violations.py`
- [ ] T032 [US2] Implement reviewer violation list and detail pages in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/src/pages/ReviewerViolationsPage.tsx` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/src/components/reviewer/ViolationDetailPanel.tsx`
- [ ] T032a [US2] Implement explicit named status states for `Pending Upload`, `Upload Failed`, `Access Denied`, and `No Violations Available` in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/status/OperatorStatusPresenter.kt` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/src/components/reviewer/ReviewerStatusState.tsx`

**Checkpoint**: User Story 2 is independently testable from unauthorized decision through reviewer-visible uploaded record.

---

## Phase 5: User Story 3 - Data Protection Controls (Priority: P1)

**Goal**: Deliver encrypted transport/storage enforcement and explicit insecure-state handling across mobile, backend, and reviewer surfaces.

**Independent Test**: Sensitive violation and evidence data never proceeds over
unprotected transport or storage paths without an explicit blocked or flagged
state.

### Tests for User Story 3

- [ ] T033 [P] [US3] Add backend contract tests for encrypted transport enforcement and insecure-request rejection in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/tests/contract/test_transport_protection_contract.py`
- [ ] T034 [P] [US3] Add backend integration tests for at-rest protection and storage-misconfiguration handling in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_storage_protection_policy.py`
- [ ] T035 [P] [US3] Add mobile integration tests for blocked upload when required protection is unavailable in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/security/UploadProtectionPolicyTest.kt`

### Implementation for User Story 3

- [ ] T036 [P] [US3] Implement backend transport-protection enforcement middleware in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/lib/transport_security.py`
- [ ] T037 [P] [US3] Implement at-rest protection policy checks for uploaded evidence and stored records in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/services/storage_protection_service.py`
- [ ] T038 [US3] Implement mobile-side upload protection preflight checks and explicit failure states in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/security/UploadProtectionCoordinator.kt`

**Checkpoint**: User Story 3 is independently testable as a complete security-control increment.

---

## Phase 6: User Story 4 - Administrative Accountability (Priority: P2)

**Goal**: Deliver persistent audit logging for access and administrative
actions, including explicit unaudited-action surfacing when audit recording
fails.

**Independent Test**: Successful and failed admin events are auditable, and an
audit-recording failure leaves the underlying action accurate while surfacing
that it was not successfully audited.

### Tests for User Story 4

- [ ] T039 [P] [US4] Add backend integration tests for successful and failed audit-entry creation in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_audit_entry_flow.py`
- [ ] T040 [P] [US4] Add backend integration tests for unaudited-action status when audit persistence fails in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_unaudited_action_status.py`
- [ ] T041 [P] [US4] Add web UI tests for explicit not-successfully-audited status rendering in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/tests/unit/audit-status-banner.test.tsx`

### Implementation for User Story 4

- [ ] T042 [P] [US4] Implement backend audit-entry repository and write policy in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/repositories/audit_repository.py`
- [ ] T043 [P] [US4] Implement administrative-event audit service and unaudited-action outcome mapping in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/services/audit_event_service.py`
- [ ] T044 [US4] Implement admin audit-status route and shared status payload in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/api/routes/audit_status.py` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/api/schemas/audit_status.py`
- [ ] T045 [US4] Implement admin-facing audit-status banner and detail panel in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/src/components/audit/AuditStatusBanner.tsx` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/admin-web/src/components/audit/AuditStatusDetail.tsx`

**Checkpoint**: User Story 4 is independently testable as a complete accountability increment.

---

## Phase 7: User Story 5 - Retention and Minimization Enforcement (Priority: P2)

**Goal**: Deliver retention-window enforcement, archival or deletion behavior,
preservation of in-policy records, and write-time minimization for stored
violation, evidence, and audit data.

**Independent Test**: Expired records are removed from active use according to
policy, in-policy records remain available, and only policy-permitted fields
persist.

### Tests for User Story 5

- [ ] T046 [P] [US5] Add backend integration tests for violation/evidence/audit retention enforcement outcomes in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_retention_enforcement.py`
- [ ] T047 [P] [US5] Add backend integration tests for premature-deletion prevention and failed-retention-run handling in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_retention_failure_and_preservation.py`
- [ ] T048 [P] [US5] Add backend integration tests for field minimization and excess-field rejection in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_data_minimization_policy.py`

### Implementation for User Story 5

- [ ] T049 [P] [US5] Implement retention-policy and enforcement-run repositories in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/repositories/retention_repository.py`
- [ ] T050 [P] [US5] Implement retention-window, archival, deletion, and preservation logic in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/services/retention_enforcement_service.py`
- [ ] T051 [US5] Implement minimization policy enforcement for uploaded violations, evidence, and audit records in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/backend/src/services/data_minimization_service.py`

**Checkpoint**: User Story 5 is independently testable as a complete compliance-lifecycle increment.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final consistency, validation, documentation, and performance work
across all user stories.

- [ ] T052 [P] Create a task-execution traceability report mapping implemented work to stories, FR/NFR/SC items, and AT coverage in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/001-remaining-uc-at/implementation-traceability.md`
- [ ] T053 [P] Execute the quickstart validation workflow and record outcomes in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/001-remaining-uc-at/quickstart-validation.md`
- [ ] T054 [P] Run a final documentation consistency pass across plan, spec, data model, contracts, and checklists in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/001-remaining-uc-at/`
- [ ] T055 Review canonical `UC_Scenarios/UC-18.md` through `UC-26.md` and `AT/AT-18.md` through `AT-26.md` for downstream documentation updates in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/UC_Scenarios/` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/AT/`
- [ ] T056 [P] Create monitoring and alert definitions or operational runbook notes for upload, reviewer retrieval, audit, encryption, and retention failures in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/001-remaining-uc-at/operational-readiness.md`
- [ ] T057 [P] Capture UX copy review notes and screenshots for operator, reviewer, and admin status flows in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/001-remaining-uc-at/ux-release-artifacts.md`
- [ ] T058 [P] Create a release rollback plan for local snapshot policy, upload/review APIs, audit persistence, and retention/minimization changes in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/001-remaining-uc-at/rollback-plan.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies.
- **Phase 2 (Foundational)**: Depends on Phase 1 and blocks all user stories.
- **Phase 3 (US1)**: Depends on Phase 2.
- **Phase 4 (US2)**: Depends on Phase 2 and can begin once US1 outputs are available for unauthorized decision handoff.
- **Phase 5 (US3)**: Depends on Phase 2 and can proceed in parallel with backend/reviewer work once the shared upload path exists.
- **Phase 6 (US4)**: Depends on Phase 2 and backend admin infrastructure.
- **Phase 7 (US5)**: Depends on Phase 2 and backend stored-record lifecycle infrastructure.
- **Phase 8 (Polish)**: Depends on the desired user story phases being complete.

### User Story Dependencies

- **US1**: Independent after foundation; best MVP candidate.
- **US2**: Depends on US1 unauthorized-decision output but is independently testable once that handoff exists.
- **US3**: Independent after foundation for security-control enforcement.
- **US4**: Independent after foundation for auditability.
- **US5**: Independent after foundation for retention/minimization.

### Dependency Graph

- `US1 -> US2`
- `US3`, `US4`, and `US5` can start after Phase 2
- `US2` can proceed alongside `US3`, `US4`, and `US5` after its local decision handoff is available

---

## Parallel Execution Examples

### User Story 1

```bash
Task: "T015 [US1] Canonical normalization and local match tests"
Task: "T016 [US1] Snapshot availability policy tests"
Task: "T017 [US1] Authorized indicator UI tests"
```

### User Story 2

```bash
Task: "T027 [US2] Violation evidence service"
Task: "T028 [US2] Upload queue manager"
Task: "T029 [US2] Uploaded violation and evidence models"
```

### User Story 3

```bash
Task: "T033 [US3] Transport protection contract tests"
Task: "T036 [US3] Transport-protection middleware"
Task: "T037 [US3] Storage protection policy service"
```

### User Story 4

```bash
Task: "T039 [US4] Audit entry integration tests"
Task: "T042 [US4] Audit repository"
Task: "T043 [US4] Audit event service"
```

### User Story 5

```bash
Task: "T046 [US5] Retention enforcement tests"
Task: "T049 [US5] Retention repository"
Task: "T050 [US5] Retention enforcement service"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2.
2. Complete Phase 3 (User Story 1).
3. Validate local match outcomes independently against `AT-18..20`.
4. Stop and demo the on-device decision MVP.

### Incremental Delivery

1. Deliver US1 for local match and operator outcome.
2. Add US2 for evidence lifecycle and reviewer access.
3. Add US3 for data-protection controls.
4. Add US4 for administrative accountability.
5. Add US5 for retention and minimization enforcement.
6. Finish with Phase 8 cross-cutting validation and documentation.

### Parallel Team Strategy

1. Team completes Setup and Foundational phases together.
2. After foundation:
   - Developer A: US1 then US2
   - Developer B: US3
   - Developer C: US4 and US5
3. Rejoin for Phase 8 validation and documentation updates.

### Format Validation

- All tasks follow the required checklist format: `- [ ] T###(optional suffix) [P?] [US?] Description with exact file path`.
- Setup, Foundational, and Polish tasks do not include a story label.
- Story-phase tasks all include `[US1]` through `[US5]`.
