# Feature Specification: US-10 to US-17 Operator Workflow Batch

**Feature Branch**: `010-017-app`  
**Created**: 2026-03-11  
**Status**: Draft  
**Input**: User description: "Merge US-10 through US-17 into one combined specification."

## Clarifications

### Session 2026-03-11

- Q: How should story scope be defined for US-10 through US-17? → A: Add one-line scope statements for each story (`US-10` … `US-17`).
- Q: For US-10, what mobile platform target should the operator app support? → A: Android only.
- Q: Should US-10 remain Android-only or be expanded to both Android and iOS in this batch? → A: Keep US-10 Android-only (iOS out of scope).
- Q: For US-11 single-tap scan start, when should scanning begin? → A: Start after prereqs and data.
- Q: For US-12 continuous operation, what run mode should scanning use? → A: Dedicated foreground hands-free mode.
- Q: For US-12, how should poor capture quality be handled during continuous scan? → A: Auto-pause and prompt reposition/resume.
- Q: For US-15 ambiguous characters, should confidence or jurisdiction rules take precedence? → A: Apply jurisdiction rules first, then confidence.
- Q: For US-16 offline capability, where should recognition and matching execute? → A: Both execute on-device with local snapshot data and deferred sync.

## User Scenarios & Testing *(mandatory)*

**Canonical Artifact Rule**: Repository-level use case documents live in
`/UC_Scenarios/UC-XX.md`. Matching acceptance test documents live in
`/AT/AT-XX.md` and reuse the same zero-padded `XX` identifier.

**Consulted Source Context**:
- `UC_Scenarios/UC-10.md` through `UC_Scenarios/UC-17.md`
- `AT/AT-10.md` through `AT/AT-17.md`
- `specs/001-009-admin-workflows/spec.md` (structure/style reference)

### User Story 1 - US-10 Android App Access (Priority: P1)

As an operator, I want to use a mobile app available on Android, so that the
system is compatible with the most common smartphone platforms.

**Why this priority**: Platform access is a hard prerequisite for all downstream
operator workflows.

**Independent Test**: Install/launch/login on supported Android; validate all
UC-10 extension paths for policy, compatibility, permission, and auth failures.

**Acceptance Scenarios**:

1. **Given** a supported Android device and valid credentials, **When** the
   operator installs and launches the app, **Then** the operator reaches the
   authenticated home screen.
2. **Given** unsupported OS/hardware, denied required permissions, or auth
   failure, **When** launch or login is attempted, **Then** enforcement use is
   blocked with clear feedback.

---

### User Story 2 - US-11 to US-13 Session Start and Continuous Automatic Recognition (Priority: P1)

As an operator, I want to start scanning with one tap and have continuous
hands-free automatic plate detection/recognition while walking.

**Why this priority**: Core operational value depends on rapid startup and
hands-free scanning continuity.

**Independent Test**: Validate AT-11, AT-12, and AT-13 flows, including startup
failures, lag/thermal adaptation, and recognition edge cases.

**Acceptance Scenarios**:

1. **Given** required permissions and an authenticated operator, **When**
   "Start Session" is tapped once, **Then** camera and detection pipeline start
   and active scanning UI is shown.
2. **Given** active foreground scanning, **When** the operator walks normally,
   **Then** frames are continuously processed and detection/recognition proceeds
   without manual capture.
3. **Given** detection/recognition challenges (no plate, tracking loss,
   recognition failure, multiple plates), **When** those conditions occur,
   **Then** the app follows UC-defined recovery behavior and continues scanning.

---

### User Story 3 - US-14 and US-15 Recognition Quality and Ambiguity Handling (Priority: P1)

As an operator, I want recognition to remain stable while walking and ambiguous
characters to be resolved using confidence and jurisdiction rules.

**Why this priority**: Recognition quality directly determines enforcement
accuracy.

**Independent Test**: Validate AT-14 and AT-15 flows for stabilization,
consensus behavior, ambiguity resolution, and uncertain-read handling.

**Acceptance Scenarios**:

1. **Given** motion while scanning, **When** a plate is tracked across frames,
   **Then** stabilization logic produces a stable recognized output or safely
   discards unstable reads.
2. **Given** ambiguous OCR characters, **When** jurisdiction rules and
   confidence are applied, **Then** the most likely valid output is selected, or
   uncertain output is handled per policy without breaking scanning.

---

### User Story 4 - US-16 and US-17 Offline Operation and Cloud Synchronization (Priority: P1)

As an operator, I want on-device recognition/matching with robust sync of
registry/constraints so enforcement remains operational and up-to-date.

**Why this priority**: Enforcement continuity requires offline capability and
reliable cloud data refresh.

**Independent Test**: Validate AT-16 and AT-17 flows for offline matching,
queued upload, missing registry handling, full/failed/partial sync behavior.

**Acceptance Scenarios**:

1. **Given** local registry/constraints are available, **When** connectivity is
   poor or unavailable, **Then** recognition and matching continue on-device and
   events are queued for upload.
2. **Given** sync is initiated, **When** cloud retrieval succeeds for both
   datasets, **Then** local registry and constraints update and subsequent
   decisions use updated data.
3. **Given** sync offline/backend/partial failures, **When** sync cannot fully
   complete, **Then** local data remains consistent and previously valid local
   data continues to be used.

## Scope

- In scope for this batch: `US-10`, `US-11`, `US-12`, `US-13`, `US-14`,
  `US-15`, `US-16`, `US-17`.
- Out of scope for this batch: stories beyond `US-17`.
- Out of scope for `US-10` in this batch: iOS mobile client support.

### Story Scope Summary

- **US-10**: Android install/launch compatibility, required permissions, and authenticated home-screen access.
- **US-11**: Single-tap scan session start with camera/pipeline initialization and startup-failure handling.
- **US-12**: Continuous hands-free foreground scanning while walking, including lag/thermal/background behavior.
- **US-13**: Automatic live-feed plate detection and recognition without manual aiming/capture.
- **US-14**: Motion-stable recognition via multi-frame tracking/stabilization and safe discard when unstable.
- **US-15**: Ambiguous-character resolution using confidence plus jurisdiction constraints, with unresolved-read handling.
- **US-16**: On-device recognition/matching for offline enforcement with local queueing and deferred upload.
- **US-17**: Cloud synchronization of authorized registry and jurisdiction constraints with consistent local-data activation.

### Edge Cases

- Android installation blocked by security policy or unmanaged source.
- Unsupported Android OS version or incompatible device hardware.
- Required permission denied or authentication failure at startup.
- Camera initialization failure or detection engine startup failure.
- Temporary lag, thermal throttling, no-plate frames, or backgrounded app.
- Plate not detected, recognition failed, tracking lost, or multiple plates in view.
- Motion-induced OCR fluctuation or insufficient stabilization window.
- Ambiguous OCR with missing rules, multiple valid candidates, no valid candidate,
  or tie-confidence outcomes.
- Offline connectivity during enforcement and deferred event upload retries.
- Missing local registry/constraints preventing full matching decisions.
- Sync offline/backend errors and partial retrieval that must not activate
  inconsistent local data.

## Story-Specific Sections

### US-10

Operator installs and runs the ALPR app on supported Android, grants required
permissions, authenticates, and reaches home screen. Failure modes include
security-policy install block, OS/hardware incompatibility, denied permissions,
and authentication errors.

### US-11

Operator starts scanning with one tap. System activates camera, initializes
pipeline, and enters active scanning UI. Missing permission, camera failure, or
engine initialization failure blocks session start with clear feedback.

### US-12

During foreground walking sessions, the app continuously captures and processes
frames without manual capture. System adapts to temporary lag and thermal load,
continues when no plate is present, and stops scanning when app is backgrounded
until resumed per session policy.

### US-13

System automatically detects and recognizes plates from live feed without manual
aiming/capture. It continues scanning through not-detected, recognition-failed,
tracking-lost, and multi-plate conditions.

### US-14

System maintains stable recognition while walking by tracking plate regions and
stabilizing output across multiple frames. Unstable or incomplete reads are not
committed as final outputs.

### US-15

When OCR produces ambiguous characters, system applies jurisdiction constraints
and confidence to resolve candidates. If rules are missing, it falls back to
confidence-only; if unresolved, it marks uncertain/unresolved and continues.

### US-16

Detection, recognition, normalization, and matching run on-device using local
registry/constraints so enforcement can continue offline. Events/evidence are
stored locally and uploaded when connectivity permits.

### US-17

App synchronizes authorized plate registry and jurisdiction constraints from the
cloud. Sync updates local datasets only when complete and valid; failed or
partial sync leaves prior consistent local data active.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST support operator access for US-10 on Android
  mobile devices.
- **FR-002**: The system MUST block US-10 operation on unsupported Android OS
  versions or incompatible hardware and provide compatibility feedback.
- **FR-003**: The system MUST require necessary runtime permissions for US-10
  and disable enforcement functionality when required permissions remain denied.
- **FR-004**: The system MUST require successful operator authentication before
  US-10 home-screen access.

- **FR-005**: The system MUST allow US-11 scan session start from a single tap
  when prerequisites are met.
- **FR-006**: The system MUST activate camera and initialize detection pipeline
  for US-11 session start.
- **FR-007**: The system MUST block US-11 start and show clear guidance when
  camera permission is denied, camera initialization fails, or engine startup
  fails.

- **FR-008**: The system MUST run US-12 continuous hands-free scanning while
  the app remains in foreground and session is active.
- **FR-009**: The system MUST continue US-12 scanning without requiring manual
  per-frame capture during normal walking operation.
- **FR-010**: The system MUST adapt US-12 processing behavior under temporary
  lag or thermal throttling without forcing manual capture.
- **FR-011**: The system MUST stop or pause active scanning when the app is
  backgrounded and MUST return to a clear resume-ready state on foreground.

- **FR-012**: The system MUST perform US-13 automatic plate detection and OCR
  from live camera feed without manual aiming/capture requirements.
- **FR-013**: For US-13 recognition failure or lost tracking, the system MUST
  retry/continue per scenario behavior and avoid forcing manual capture.
- **FR-014**: For US-13 multiple plates in view, the system MUST process based
  on a stable prioritization strategy and continue scanning.

- **FR-015**: The system MUST apply US-14 multi-frame tracking and stabilization
  logic before presenting a final recognized output.
- **FR-016**: For US-14 unstable tracking or insufficient stabilization window,
  the system MUST discard unstable reads and continue scanning.

- **FR-017**: The system MUST apply US-15 jurisdiction constraints and
  confidence scores when resolving ambiguous OCR characters.
- **FR-018**: If US-15 jurisdiction constraints are unavailable, the system MUST
  use confidence-only fallback and flag reduced-trust output per policy.
- **FR-019**: If US-15 no candidate satisfies constraints, the system MUST mark
  read as uncertain/unresolved and continue scanning.
- **FR-020**: If US-15 confidence values are too close, the system MUST apply a
  deterministic tie-break policy.

- **FR-021**: The system MUST perform US-16 recognition and matching on-device
  using locally available registry and constraint data.
- **FR-022**: For US-16 offline connectivity, the system MUST continue
  enforcement decisions using local data and queue events/evidence for later
  upload.
- **FR-023**: If US-16 local registry data is missing, the system MUST indicate
  that matching decision cannot be determined per policy.
- **FR-024**: The system MUST retry deferred US-16 uploads automatically when
  connectivity returns.

- **FR-025**: The system MUST support US-17 synchronization of both authorized
  registry and jurisdiction constraints from cloud services.
- **FR-026**: The system MUST update local US-17 datasets after successful full
  retrieval and make updated data available for subsequent decisions.
- **FR-027**: For US-17 sync offline/backend failure, the system MUST retain
  previous local data unchanged.
- **FR-028**: For US-17 partial retrieval failure, the system MUST NOT apply
  partial updates and MUST preserve a consistent local dataset.

### Requirement Clarifications By Use Case

#### UC-10 Clarifications

- Note: `FR-001` through `FR-004` define baseline US-10 behavior, while
  `FR-029` through `FR-032` define explicit, testable UC-10 constraints and
  failure classification details.

- **FR-029**: US-10 installation MUST use approved distribution channels only
  (managed enterprise distribution or approved app store). Installation from
  unknown/unmanaged sources MUST be blocked for enforcement use. Policy
  source-of-truth MUST be enterprise device policy (MDM/managed configuration).
- **FR-030**: "Supported Android device" for US-10 MUST mean Android 10+ with
  camera hardware capable of continuous autofocus and at least 4 GB RAM.
- **FR-031**: Required US-10 runtime permissions MUST explicitly request camera
  access. Network capability MUST be declared at manifest level and validated as
  an authentication prerequisite. If required access/prerequisite is missing,
  enforcement workflows remain blocked.
- **FR-032**: US-10 startup failures MUST map to explicit user-facing states:
  incompatible device, permission missing, authentication failed, or network
  unavailable for authentication.
- **FR-063**: US-10 authentication network failure classification MUST use a
  deterministic boundary: mark `network_unavailable_for_authentication` after a
  5-second auth request timeout and up to 2 retry attempts.

#### UC-11 Clarifications

- **FR-033**: US-11 "single tap" start MUST be idempotent: one press starts
  the session; duplicate taps during startup MUST NOT create duplicate sessions.
- **FR-034**: US-11 prerequisites MUST be validated before startup completes:
  authenticated operator, required permissions granted, and required local data
  available for scanning workflow entry.
- **FR-035**: US-11 active scanning UI MUST expose three explicit indicators:
  scanning active state, camera live-feed status, and current session state.
- **FR-036**: If permissions are denied repeatedly for US-11, the app MUST keep
  startup blocked and provide a deterministic remediation path.
- **FR-057**: If camera resources are unavailable due to OS/app conflict during
  US-11 startup, the app MUST remain in blocked-start state and expose explicit
  retry guidance.
- **FR-058**: If US-11 startup partially succeeds (camera active but engine not
  initialized), the app MUST rollback to non-scanning state and prevent
  ambiguous session status.

#### UC-12 Clarifications

- **FR-037**: For US-12, "normal walking operation" MUST be interpreted as
  operator pace in the range of 1.0 to 1.5 m/s.
- **FR-038**: For US-12 no-plate frames, the app MUST continue scanning and
  MUST NOT prompt for manual capture.
- **FR-039**: For US-12 poor capture quality, the app MUST auto-pause and show
  reposition/resume guidance, then resume hands-free scanning when criteria are
  restored.
- **FR-040**: For US-12 foreground/background transitions, scanning MUST stop in
  background and return to a deterministic resume-ready state on foreground.

#### UC-13 Clarifications

- **FR-041**: For US-13, a "recognized plate string" MUST satisfy active
  jurisdiction format constraints and OCR confidence acceptance thresholds.
- **FR-042**: US-13 multi-plate prioritization MUST be deterministic: prioritize
  highest tracking stability, then nearest apparent plate region.
- **FR-043**: US-13 recognition retry window MUST be bounded (up to 15 frames or
  1.0 second while plate remains in view), after which unresolved reads are
  marked unrecognized and scanning continues.

#### UC-14 Clarifications

- **FR-044**: US-14 stabilization MUST use a bounded multi-frame window
  (10 to 15 frames) and consensus threshold (>=70% candidate agreement) before
  committing a final output.
- **FR-045**: US-14 MUST suppress unstable interim candidates from being treated
  as final results in operator-visible decision outputs.

#### UC-15 Clarifications

- **FR-046**: US-15 ambiguity handling MUST evaluate jurisdiction constraints
  first, then confidence ordering among candidates that satisfy constraints.
- **FR-047**: US-15 confidence-only fallback MUST explicitly label outputs as
  reduced-trust when jurisdiction constraints are unavailable.
- **FR-048**: US-15 deterministic tie-break order MUST be: jurisdiction template
  fit, then position-specific character class preference, then lexical fallback.

#### UC-16 Clarifications

- **FR-049**: US-16 "on-device" MUST mean detection, OCR, normalization, and
  matching execute without a required live network round-trip.
- **FR-050**: US-16 queued events/evidence MUST persist across app restarts
  until successful upload confirmation.
- **FR-051**: US-16 deferred uploads MUST retry automatically with bounded
  backoff while keeping local queue state consistent.
- **FR-052**: US-16 enforcement decisions MUST be blocked with "cannot
  determine" status if required local registry snapshot is missing.
- **FR-059**: If US-16 local queue storage reaches configured capacity, the app
  MUST preserve newest decision-critical events, log retention impact, and
  surface queue-capacity state for operator awareness.
- **FR-060**: US-16 local registry freshness MUST be evaluated against sync
  metadata; if freshness exceeds policy threshold, enforcement decisions MUST be
  marked reduced-trust or cannot-determine per policy.

#### UC-17 Clarifications

- **FR-053**: US-17 synchronization MUST be triggered at app launch and through
  an explicit manual sync action.
- **FR-054**: US-17 local activation MUST be atomic across both datasets:
  registry and jurisdiction constraints MUST update as one consistent version.
- **FR-055**: US-17 sync failure states (offline, backend error, partial fetch)
  MUST preserve the last fully consistent local snapshot.
- **FR-056**: US-17 sync status MUST expose deterministic outcomes: success,
  failed-offline, failed-backend, or failed-partial; all with unchanged local
  data unless full success occurs.
- **FR-061**: If retrieved registry and constraints version/hash metadata do not
  represent a compatible pair, US-17 MUST treat sync as failed-partial and keep
  the previous local snapshot active.
- **FR-062**: US-17 repeated failed sync attempts MUST use bounded retry/backoff
  policy and MUST NOT degrade local snapshot consistency.

### Non-Functional Requirements *(mandatory)*

- **NFR-001**: US-11 session start MUST be perceived as immediate in normal
  conditions and validated by AT-11 acceptance outcomes.
- **NFR-002**: US-12 through US-14 scanning behavior MUST remain hands-free in
  foreground operation and validated by AT-12 through AT-14.
- **NFR-003**: US-15 ambiguity handling MUST produce deterministic and
  reproducible outcomes under equivalent inputs.
- **NFR-004**: US-16 offline enforcement workflow MUST remain operational
  without continuous connectivity when local data exists.
- **NFR-005**: US-17 sync workflow MUST preserve local data consistency under
  failure and partial-retrieval conditions.
- **NFR-006**: US-11 startup from single-tap action to active scan state SHOULD
  complete within 2.0 seconds in normal conditions (P95).
- **NFR-007**: US-12/US-13/US-14 hands-free operation MUST require zero manual
  capture actions during primary scan flows validated by AT-12 through AT-14.
- **NFR-008**: US-15 ambiguity resolution MUST be deterministic: equivalent input
  candidates and constraints MUST produce the same output candidate.
- **NFR-009**: US-16 local enforcement decision latency SHOULD remain <=500 ms
  P95 when required local snapshots are available.
- **NFR-010**: US-16 queued events MUST remain durable across process restart
  and temporary connectivity loss.
- **NFR-011**: US-17 sync update semantics MUST prevent mixed-version local
  registry/constraint state under partial retrieval failure.
- **NFR-012**: US-16 queue persistence and replay MUST tolerate app restart and
  transient storage pressure without losing decision-critical events.
- **NFR-013**: US-17 sync retries SHOULD use bounded exponential backoff with
  deterministic retry caps to avoid backend overload.

### Key Entities *(include if feature involves data)*

- **Authorized Plate Registry Snapshot**: Local synchronized dataset used for
  on-device matching decisions.
- **Jurisdiction Constraints Snapshot**: Local synchronized rules used for
  normalization and ambiguity resolution.
- **Recognition Candidate**: OCR output candidate with confidence metadata.
- **Stabilized Plate Read**: Multi-frame derived plate output eligible for
  downstream matching.
- **Queued Enforcement Event**: Locally stored event/evidence awaiting upload.

## Assumptions

- `UC-10` through `UC-17` and `AT-10` through `AT-17` are the source of truth
  for US-10 through US-17 behavior.
- This spec restates those artifacts and adds explicit measurable criteria needed
  for requirement clarity, traceability, and acceptance readiness.

## Dependency Constraints

- Cloud authentication is required for initial operator login and successful
  sync operations; offline enforcement depends on previously available local
  snapshots.
- Local registry snapshot and jurisdiction constraints snapshot are the only
  authoritative inputs for offline US-16 matching decisions.
- Sync success requires both cloud datasets; partial retrieval MUST NOT alter
  active local decision data.

## Runtime Dependencies By Use Case

- **UC-10**: Android OS compatibility layer, distribution channel policy, auth
  service connectivity for login, and runtime permission manager.
- **UC-11**: Camera subsystem, detection engine startup path, local snapshot
  availability gate, and scan-session state manager.
- **UC-12**: Foreground execution policy, frame pipeline scheduler, thermal/load
  adaptation controls, and background transition handler.
- **UC-13**: Plate detection module, OCR module, tracking state, and
  multi-target prioritization logic.
- **UC-14**: Stabilization/consensus aggregator, tracking continuity monitor,
  and unstable-read discard policy.
- **UC-15**: Ambiguity candidate generator, jurisdiction-rules engine,
  confidence scorer, and deterministic tie-breaker.
- **UC-16**: On-device recognition/matching engine, local registry/constraint
  snapshots, durable local queue, and upload retry worker.
- **UC-17**: Registry sync endpoint, constraints sync endpoint, atomic local
  activation mechanism, and sync status reporting state machine.

## Traceability Matrix

### UC-10 Traceability

- Main flow and extensions (`UC-10`): `FR-001` to `FR-004`, `FR-029` to
  `FR-032`, `FR-063`, `SC-001`.

### UC-11 Traceability

- Main flow and extensions (`UC-11`): `FR-005` to `FR-007`, `FR-033` to
  `FR-036`, `FR-057`, `FR-058`, `NFR-001`, `NFR-006`, `SC-002`, `SC-006`.

### UC-12 Traceability

- Main flow and extensions (`UC-12`): `FR-008` to `FR-011`, `FR-037` to
  `FR-040`, `NFR-002`, `NFR-007`, `SC-003`.

### UC-13 Traceability

- Main flow and extensions (`UC-13`): `FR-012` to `FR-014`, `FR-041` to
  `FR-043`, `NFR-002`, `NFR-007`, `SC-003`.

### UC-14 Traceability

- Main flow and extensions (`UC-14`): `FR-015`, `FR-016`, `FR-044`, `FR-045`,
  `NFR-002`, `NFR-007`, `SC-004`.

### UC-15 Traceability

- Main flow and extensions (`UC-15`): `FR-017` to `FR-020`, `FR-046` to
  `FR-048`, `NFR-003`, `NFR-008`, `SC-004`.

### UC-16 Traceability

- Main flow and extensions (`UC-16`): `FR-021` to `FR-024`, `FR-049` to
  `FR-052`, `FR-059`, `FR-060`, `NFR-004`, `NFR-009`, `NFR-010`, `NFR-012`,
  `SC-005`, `SC-011`, `SC-012`.

### UC-17 Traceability

- Main flow and extensions (`UC-17`): `FR-025` to `FR-028`, `FR-053` to
  `FR-056`, `FR-061`, `FR-062`, `NFR-005`, `NFR-011`, `NFR-013`, `SC-005`,
  `SC-013`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `AT-10.1` through `AT-10.7` pass for US-10 Android-access
  scenarios.
- **SC-002**: `AT-11.1` through `AT-11.5` pass for US-11 single-tap startup
  behavior.
- **SC-003**: `AT-12.1` through `AT-12.5` and `AT-13.1` through `AT-13.5` pass
  for continuous hands-free detection and recognition.
- **SC-004**: `AT-14.1` through `AT-14.4` and `AT-15.1` through `AT-15.5` pass
  for stabilization and ambiguity-resolution behavior.
- **SC-005**: `AT-16.1` through `AT-16.4` and `AT-17.1` through `AT-17.4` pass
  for offline operation and synchronization consistency.
- **SC-006**: For US-11 startup reliability, 100 consecutive single-tap session
  starts under normal conditions complete without duplicate session creation.
- **SC-007**: For US-12, no-plate and lag/thermal scenarios preserve hands-free
  operation without manual capture in AT-12.2 through AT-12.4.
- **SC-008**: For US-13, unresolved reads after bounded retry window are marked
  unrecognized without forcing manual capture in AT-13.3/AT-13.4.
- **SC-009**: For US-14, only stabilized final outputs are emitted; unstable
  interim reads are discarded per AT-14.2 through AT-14.4.
- **SC-010**: For US-15, tie conditions produce identical final output across
  repeated equivalent runs in AT-15.5.
- **SC-011**: For US-16, offline local decision flow remains available when
  snapshots exist, and "cannot determine" is shown when snapshot missing.
- **SC-012**: For US-16 queue resilience, queued events survive app restart and
  upload on connectivity restoration in AT-16.4.
- **SC-013**: For US-17, partial retrieval MUST never activate mixed-version
  local data, and full sync activates both datasets together in AT-17.1/AT-17.4.
