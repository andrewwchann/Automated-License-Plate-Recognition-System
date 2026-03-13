# Tasks: US-10 to US-17 Operator Workflow Batch

**Input**: Design documents from `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/`

**Tests**: Required by this feature scope (`AT-10..AT-17` conformance and constitution testing rigor).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize Android operator app skeleton and shared backend sync scaffolding.

- [ ] T001 Create mobile app module structure in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/`
- [ ] T002 Initialize Android project configuration (Android 10+ target, Kotlin toolchain) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/build.gradle.kts`
- [ ] T003 [P] Configure Android permissions and foreground camera service manifest entries in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/AndroidManifest.xml`
- [ ] T004 [P] Add mobile dependency versions (CameraX, Room, WorkManager, ML runtime) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/gradle/libs.versions.toml`
- [ ] T005 Create backend API client config for sync endpoints in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/sync/ApiClient.kt`
- [ ] T006 [P] Add test fixture directories for perception/regression evidence in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/resources/fixtures/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build core domain models, persistence, session state, and sync/matching foundations required by all stories.

**⚠️ CRITICAL**: No user story implementation begins until this phase is complete.

- [ ] T007 Implement shared domain entities (`OperatorSession`, `ScanSession`, `StabilizedPlateRead`, `MatchDecision`) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/domain/`
- [ ] T008 [P] Implement Room schema for snapshots, events, sync transactions, and queue metadata in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/data/local/AlprDatabase.kt`
- [ ] T009 [P] Implement repositories for registry/constraints snapshots and version-hash pairing in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/data/repo/SnapshotRepository.kt`
- [ ] T010 Implement scan session state machine (`starting|active|paused|stopped|failed`) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/session/ScanSessionManager.kt`
- [ ] T011 [P] Implement sync transaction model and status taxonomy (`success|failed_offline|failed_backend|failed_partial`) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/sync/SyncTransactionManager.kt`
- [ ] T012 [P] Implement durable queued upload worker with bounded backoff in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/upload/DeferredUploadWorker.kt`
- [ ] T013 Implement structured audit/event logging for decision-critical operations in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/logging/AuditLogger.kt`
- [ ] T014 Create shared conformance mapping document from FR/NFR/SC to UC/AT IDs in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/traceability-map.md`

**Checkpoint**: Foundation complete; user stories can proceed.

---

## Phase 3: User Story 1 - US-10 Android App Access (Priority: P1) 🎯 MVP

**Goal**: Deliver Android installation/launch/auth access with explicit compatibility and permission gating.

**Independent Test**: Supported Android device reaches authenticated home screen; unsupported/permission/auth failures are blocked with explicit state.

### Tests for User Story 1

- [ ] T015 [P] [US1] Add unit tests for platform compatibility policy in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/access/PlatformPolicyTest.kt`
- [ ] T016 [P] [US1] Add instrumentation test for permission-denied startup behavior in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/access/PermissionGateTest.kt`
- [ ] T017 [P] [US1] Add instrumentation test for authentication-gated home entry in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/access/AuthEntryTest.kt`

### Implementation for User Story 1

- [ ] T018 [US1] Implement approved distribution/installation channel checks in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/access/InstallPolicyManager.kt`
- [ ] T019 [US1] Implement supported-device evaluator (Android 10+, camera autofocus, RAM threshold) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/access/DeviceCompatibilityService.kt`
- [ ] T020 [US1] Implement runtime camera permission gate and authentication network-prerequisite validation for enforcement entry in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/access/PermissionGate.kt`
- [ ] T021 [US1] Implement auth-before-home flow and failure-state mapping in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/access/AuthAccessController.kt`
- [ ] T022 [US1] Implement startup failure state UI for incompatible/permission/auth/network cases in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/access/AccessStatusScreen.kt`
- [ ] T023 [US1] Update UC-10 validation steps and FR-to-AT traceability evidence in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/quickstart.md` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/traceability-map.md`

**Checkpoint**: US1 independently testable and MVP-demo ready.

---

## Phase 4: User Story 2 - US-11 to US-13 Session Start + Continuous Automatic Recognition (Priority: P1)

**Goal**: Deliver single-tap start with prerequisite gates and continuous hands-free detection/recognition in foreground scanning.

**Independent Test**: One-tap start enters active scan state; foreground walking processes frames continuously without manual capture; no-plate and detection failures follow defined continuation behavior.

### Tests for User Story 2

- [ ] T024 [P] [US2] Add integration test for idempotent single-tap start behavior in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/SingleTapStartTest.kt`
- [ ] T025 [P] [US2] Add integration test for foreground/background pause-resume transitions in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/ForegroundLifecycleTest.kt`
- [ ] T026 [P] [US2] Add perception fixture regression test for no-plate and detection-failure continuation in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/recognition/DetectionContinuationFixtureTest.kt`
- [ ] T027 [P] [US2] Add bounded retry-window test for recognition failure path (<=15 frames or <=1s) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/recognition/RetryWindowPolicyTest.kt`
- [ ] T067 [P] [US2] Add integration test for auto-pause with reposition/resume guidance under poor capture quality in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/CaptureQualityAutoPauseTest.kt`
- [ ] T068 [P] [US2] Add integration test for continuous scanning within 1.0-1.5 m/s walking pace envelope in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/WalkingPaceContinuityTest.kt`
- [ ] T069 [P] [US2] Add unit test for recognized-output acceptance policy (jurisdiction format + OCR confidence threshold) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/recognition/RecognizedPlateAcceptancePolicyTest.kt`
- [ ] T070 [P] [US2] Add fixture test for multi-plate deterministic prioritization order (tracking stability then nearest region) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/recognition/MultiPlatePrioritizationOrderTest.kt`

### Implementation for User Story 2

- [ ] T028 [US2] Implement startup prerequisite gate (auth, permissions, required local data) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/session/StartPrerequisiteValidator.kt`
- [ ] T029 [US2] Implement idempotent start-session orchestration in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/session/StartSessionUseCase.kt`
- [ ] T030 [P] [US2] Implement continuous frame ingestion and processing loop for foreground mode in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/pipeline/ForegroundScanPipeline.kt`
- [ ] T031 [P] [US2] Implement detection-first OCR flow with multi-plate deterministic prioritization in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/recognition/LiveRecognitionService.kt`
- [ ] T032 [US2] Implement auto-pause/reposition/resume guidance for poor capture quality in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/scan/ScanQualityController.kt`
- [ ] T033 [US2] Implement active scanning UI indicators (scanning, camera feed, session state) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/scan/ActiveScanScreen.kt`
- [ ] T034 [US2] Update contract conformance notes for US-11..US-13 behaviors in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/contracts/mobile-scan-session-contract.md`
- [ ] T063 [P] [US2] Add startup latency instrumentation test for <=2.0s P95 target in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/StartupLatencyBudgetTest.kt`
- [ ] T064 [US2] Add reliability soak test for 100 consecutive single-tap starts with no duplicate sessions in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/SingleTapStartReliabilityTest.kt`
- [ ] T065 [US2] Implement repeated-permission-denial remediation routing in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/session/StartFailureRemediationController.kt`
- [ ] T066 [US2] Implement camera-resource-conflict explicit retry guidance flow in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/session/CameraConflictRecoveryHandler.kt`
- [ ] T071 [US2] Implement recognized-output acceptance policy evaluator (jurisdiction format + OCR confidence threshold) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/recognition/RecognizedPlateAcceptancePolicy.kt`

**Checkpoint**: US2 independently testable with US-11/12/13 criteria.

---

## Phase 5: User Story 3 - US-14 and US-15 Stabilization + Ambiguity Resolution (Priority: P1)

**Goal**: Deliver motion-stable final reads and deterministic ambiguity resolution using jurisdiction rules then confidence.

**Independent Test**: Stabilization only commits final outputs after consensus; ambiguous candidates resolve deterministically with unresolved and fallback policies correctly applied.

### Tests for User Story 3

- [ ] T035 [P] [US3] Add stabilization consensus threshold unit test (10-15 frame, >=70%) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/stability/StabilizationPolicyTest.kt`
- [ ] T036 [P] [US3] Add fixture regression test for unstable-read discard behavior in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/stability/UnstableDiscardFixtureTest.kt`
- [ ] T037 [P] [US3] Add unit test for ambiguity resolution precedence (rules before confidence) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/ambiguity/ResolutionPrecedenceTest.kt`
- [ ] T038 [P] [US3] Add unit test for deterministic tie-break order in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/ambiguity/TieBreakPolicyTest.kt`
- [ ] T072 [P] [US3] Add integration test to verify unstable interim reads are never published to operator-visible decision stream in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/stability/InterimOutputSuppressionTest.kt`
- [ ] T073 [P] [US3] Add determinism regression test for repeated equivalent ambiguity inputs producing identical outputs in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/ambiguity/DeterministicRepeatabilityTest.kt`
- [ ] T074 [P] [US3] Add unit test for confidence-only fallback reduced-trust labeling when constraints are unavailable in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/ambiguity/ReducedTrustFallbackPolicyTest.kt`

### Implementation for User Story 3

- [ ] T039 [US3] Implement stabilization window and consensus aggregator in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/stability/StabilizationEngine.kt`
- [ ] T040 [US3] Implement final-output gate to suppress unstable interim candidates from operator-visible decision channels in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/stability/FinalOutputGate.kt`
- [ ] T041 [P] [US3] Implement jurisdiction-rules candidate filter in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ambiguity/JurisdictionConstraintFilter.kt`
- [ ] T042 [P] [US3] Implement confidence ranking and deterministic tie-break pipeline in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ambiguity/CandidateSelectionEngine.kt`
- [ ] T043 [US3] Implement reduced-trust labeling for confidence-only fallback and unresolved outcomes in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ambiguity/ResolutionStatusPublisher.kt`
- [ ] T044 [US3] Update conformance notes for US-14/US-15 in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/traceability-map.md`

**Checkpoint**: US3 independently testable with stable read and ambiguity behavior.

---

## Phase 6: User Story 4 - US-16 and US-17 Offline Matching + Cloud Sync Consistency (Priority: P1)

**Goal**: Deliver robust offline decision continuity and atomic, consistent sync behavior for registry + constraints.

**Independent Test**: Offline matching works with local snapshots, missing snapshots produce cannot-determine, queued events survive restart, and sync never activates partial/mixed-version data.

### Tests for User Story 4

- [ ] T045 [P] [US4] Add integration test for offline decision continuity with local snapshots in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/offline/OfflineDecisionFlowTest.kt`
- [ ] T046 [P] [US4] Add integration test for cannot-determine behavior when registry missing in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/offline/MissingRegistryPolicyTest.kt`
- [ ] T047 [P] [US4] Add integration test for queue persistence across app restart in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/upload/QueueDurabilityTest.kt`
- [ ] T048 [P] [US4] Add contract test for atomic full-sync apply and partial-sync rejection in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/sync/AtomicSyncApplyContractTest.kt`
- [ ] T049 [P] [US4] Add retry/backoff behavior test for repeated sync failures in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/sync/SyncRetryPolicyTest.kt`
- [ ] T075 [P] [US4] Add integration test for stale snapshot freshness policy outcomes (`reduced_trust` vs `cannot_determine`) using sync metadata thresholds in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/offline/SnapshotFreshnessPolicyTest.kt`
- [ ] T076 [P] [US4] Add performance instrumentation test to validate on-device decision latency <=500 ms P95 with valid local snapshots in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/perf/LocalDecisionLatencyBudgetTest.kt`
- [ ] T077 [P] [US4] Add integration test for sync trigger contract (app launch and manual action both initiate sync transaction) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/sync/SyncTriggerContractTest.kt`
- [ ] T078 [P] [US4] Add contract test for sync status taxonomy mapping (`failed_offline|failed_backend|failed_partial`) with no local snapshot mutation on non-success in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/sync/SyncStatusNoMutationContractTest.kt`

### Implementation for User Story 4

- [ ] T050 [US4] Implement on-device matching service using active local snapshot pair in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/matching/OnDeviceMatchingService.kt`
- [ ] T051 [US4] Implement missing/stale snapshot policy (`cannot_determine` or reduced-trust) driven by sync-metadata freshness thresholds in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/matching/SnapshotAvailabilityPolicy.kt`
- [ ] T052 [P] [US4] Implement queue-capacity retention policy for decision-critical events in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/upload/QueueCapacityPolicy.kt`
- [ ] T053 [P] [US4] Implement launch-triggered and manual-triggered sync orchestration in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/sync/SyncOrchestrator.kt`
- [ ] T054 [US4] Implement version/hash compatibility validation gate before local snapshot activation in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/sync/SnapshotCompatibilityValidator.kt`
- [ ] T055 [US4] Implement sync status state machine (`success|failed_offline|failed_backend|failed_partial`) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/sync/SyncStatusManager.kt`
- [ ] T056 [US4] Update cloud sync contract conformance evidence in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/contracts/cloud-sync-contract.md`

**Checkpoint**: US4 independently testable with offline + sync consistency behavior.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final consistency, performance, validation, and documentation updates across all stories.

- [ ] T057 [P] Run full AT conformance trace audit and update mapping in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/traceability-map.md`
- [ ] T058 [P] Consolidate perception fixture evaluation report with thresholds in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/evaluation-report.md`
- [ ] T059 Tune startup and local-match latency budgets against NFR targets in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/perf/PerformanceTuningNotes.md`
- [ ] T060 [P] Review and update impacted UC/AT references for consistency in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/UC_Scenarios/` and `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/AT/`
- [ ] T061 Execute quickstart validation workflow and record outcomes in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/quickstart-validation.md`
- [ ] T062 [P] Final documentation consistency pass (`plan/spec/data-model/contracts/checklists`) in `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies.
- **Phase 2 (Foundational)**: Depends on Phase 1; blocks all user stories.
- **Phase 3 (US1)**: Depends on Phase 2.
- **Phase 4 (US2)**: Depends on Phase 2.
- **Phase 5 (US3)**: Depends on Phase 2 and shared recognition pipeline from US2.
- **Phase 6 (US4)**: Depends on Phase 2 and shared recognition/decision artifacts from US3.
- **Phase 7 (Polish)**: Depends on completion of all story phases.

### User Story Dependencies

- **US1**: Independent after foundation.
- **US2**: Independent after foundation.
- **US3**: Depends on US2 recognition output structures but independently testable once integrated.
- **US4**: Depends on US3 stabilized/ambiguity outputs and foundational sync data structures.

### Dependency Graph

- `US1 -> (independent deployment candidate)`
- `US2 -> US3 -> US4`
- `US1` and `US2` can begin in parallel after foundation.

---

## Parallel Execution Examples

### User Story 1

```bash
Task: "T015 [US1] Platform policy tests"
Task: "T016 [US1] Permission gate instrumentation"
Task: "T017 [US1] Auth entry instrumentation"
```

### User Story 2

```bash
Task: "T030 [US2] Foreground scan pipeline"
Task: "T031 [US2] Live recognition service"
Task: "T033 [US2] Active scan UI indicators"
```

### User Story 3

```bash
Task: "T041 [US3] Jurisdiction constraint filter"
Task: "T042 [US3] Candidate selection engine"
Task: "T038 [US3] Deterministic tie-break test"
```

### User Story 4

```bash
Task: "T052 [US4] Queue capacity policy"
Task: "T053 [US4] Sync orchestrator"
Task: "T049 [US4] Sync retry policy test"
```

---

## Implementation Strategy

### MVP First

1. Complete Phase 1 and Phase 2.
2. Complete Phase 3 (US1 Android access).
3. Validate US1 independently against UC-10/AT-10 criteria.
4. Demo/deploy MVP access foundation.

### Incremental Delivery

1. Add US2 (session start + continuous recognition) and validate AT-11..AT-13.
2. Add US3 (stabilization + ambiguity) and validate AT-14..AT-15.
3. Add US4 (offline matching + sync consistency) and validate AT-16..AT-17.
4. Complete Phase 7 cross-cutting validation.

### Format Validation

- All tasks follow required checklist format: `- [ ] T### [P?] [US?] Description with absolute file path`.
- Setup/foundational/polish tasks have no story label.
- User story tasks include `[US1]`..`[US4]`.
