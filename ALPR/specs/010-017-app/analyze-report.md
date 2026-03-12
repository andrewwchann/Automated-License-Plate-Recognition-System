# Analyze Report (UC-10 to UC-17)

## UC-10

### Findings Table

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| I1 | Inconsistency | HIGH | `spec.md:289-290`, `tasks.md:58` | `FR-031`/`T020` treat `network access` as a runtime permission alongside camera. On Android, camera is runtime; network is normally manifest-time. | Split permission handling in wording/implementation: runtime gate for camera; manifest/network-availability checks separately. |
| D1 | Duplication | MEDIUM | `spec.md:214-221`, `spec.md:284-292` | US-10 has two requirement blocks (`FR-001..004` and `FR-029..032`) with overlapping intent (access, compatibility, permissions, auth). | Keep both but add explicit “base vs clarified constraints” phrasing or merge into a single normalized FR set to reduce drift risk. |
| U1 | Underspecification | MEDIUM | `spec.md:284-286`, `tasks.md:56` | `FR-029` says approved distribution channels, but enforcement source-of-truth is not explicit (local policy file, backend flag, MDM state). | Specify exact policy source and validation mechanism in spec/plan to make this independently testable across devices. |
| A1 | Ambiguity | LOW | `spec.md:291-293` | “network unavailable for authentication” appears in failure taxonomy, but retry/timeout boundary for classifying this state is not explicit for UC-10. | Add explicit auth timeout/retry boundary (e.g., timeout window, retry count) to make failure-state transitions deterministic. |
| U2 | Underspecification | LOW | `tasks.md:61` | `T023` updates quickstart, but there is no explicit UC-10-specific traceability evidence task (e.g., FR→AT mapping artifact update) in US1 phase. | Add a US1 traceability update task or reference to existing `traceability-map.md` for UC-10 closure evidence. |

### Actions Log

- 2026-03-12: Initial UC-10 analysis recorded. No remediation edits applied yet from this report.
- 2026-03-12: Remediated I1 by updating `FR-031` and `T020` to separate runtime
  camera permission from network authentication prerequisite handling.
- 2026-03-12: Remediated U1 by updating `FR-029` with explicit policy
  source-of-truth (`MDM/managed configuration`).
- 2026-03-12: Remediated A1 by adding `FR-063` deterministic auth timeout/retry
  boundary (`5s`, `2 retries`).
- 2026-03-12: Remediated U2 by expanding `T023` to include explicit UC-10
  FR-to-AT traceability artifact update.
- 2026-03-12: Addressed D1 risk by adding clarifying note that `FR-001..004`
  are baseline and `FR-029..032` are explicit testable constraints.

### Post-Action Findings Table

| ID | Category | Severity | Status | Notes |
|----|----------|----------|--------|-------|
| I1 | Inconsistency | HIGH | Resolved | Permission semantics split between runtime camera access and network prerequisite check. |
| D1 | Duplication | MEDIUM | Mitigated | Baseline-vs-clarification note added; no direct conflict remains. |
| U1 | Underspecification | MEDIUM | Resolved | Distribution policy source-of-truth made explicit in FR-029. |
| A1 | Ambiguity | LOW | Resolved | Deterministic auth timeout/retry boundary added in FR-063. |
| U2 | Underspecification | LOW | Resolved | US1 traceability update explicitly included in T023. |

---

## UC-11

### Findings Table

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| I1 | Inconsistency | HIGH | `spec.md:309-311`, `contracts/mobile-scan-session-contract.md:11-14` | `FR-034` requires local data prerequisite at startup, but session-start contract preconditions omitted it. | Add local snapshot prerequisite to session-start contract preconditions. |
| U1 | Underspecification | MEDIUM | `spec.md:314-318`, `contracts/mobile-scan-session-contract.md:19-22` | `FR-036` and `FR-057` require deterministic repeated-denial/camera-conflict remediation, but contract failure behavior was generic. | Encode explicit blocked-start remediation and conflict-retry guidance semantics in contract. |
| C1 | Coverage Gap | HIGH | `spec.md:408`, `tasks.md:75-88` | `NFR-006` startup latency target (`<=2.0s P95`) had no explicit US2 test task. | Add dedicated startup latency budget test task in US2 phase. |
| C2 | Coverage Gap | MEDIUM | `spec.md:530-531`, `tasks.md:75-88` | `SC-006` requires 100 consecutive single-tap starts with no duplicates; no explicit soak/reliability test task existed. | Add explicit reliability soak test task for 100-start criterion. |

### Actions Log

- 2026-03-12: Section initialized.
- 2026-03-12: Remediated I1 by adding required local snapshot data to US-11
  session-start contract preconditions.
- 2026-03-12: Remediated U1 by adding explicit repeated-permission-denial
  remediation and camera-conflict retry guidance semantics to failure contract.
- 2026-03-12: Remediated C1 by adding `T063` startup latency budget test task
  (`<=2.0s P95`) under US2.
- 2026-03-12: Remediated C2 by adding `T064` reliability soak test task for
  100 consecutive single-tap starts.
- 2026-03-12: Added implementation coverage tasks `T065` and `T066` for
  deterministic remediation and camera-conflict recovery handling.

### Post-Action Findings Table

| ID | Category | Severity | Status | Notes |
|----|----------|----------|--------|-------|
| I1 | Inconsistency | HIGH | Resolved | Contract preconditions now include required local data availability. |
| U1 | Underspecification | MEDIUM | Resolved | Failure contract now encodes deterministic remediation and conflict retry guidance. |
| C1 | Coverage Gap | HIGH | Resolved | US2 now includes explicit startup latency budget test task (`T063`). |
| C2 | Coverage Gap | MEDIUM | Resolved | US2 now includes explicit 100-start reliability soak test (`T064`). |

---

## UC-12

### Findings Table

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| I1 | Inconsistency | HIGH | `spec.md:327-333`, `contracts/mobile-scan-session-contract.md:29-35` | UC-12 FR clarifications require explicit no-plate continuation and auto-pause/reposition/resume behavior, but continuous-scan contract previously stated only generic continuous scanning. | Add explicit no-plate and poor-capture auto-pause/resume clauses to UC-12 contract. |
| U1 | Underspecification | MEDIUM | `spec.md:325-326`, `contracts/mobile-scan-session-contract.md:29-35` | FR-037 defines a normal walking pace envelope (1.0-1.5 m/s), but contract had no operational pace criterion. | Add pace envelope statement to continuous scan contract. |
| C1 | Coverage Gap | HIGH | `spec.md:329-331`, `tasks.md:75-92` | FR-039 auto-pause/reposition/resume behavior had implementation task (`T032`) but no dedicated verification task. | Add explicit integration test task for poor-capture auto-pause guidance behavior. |
| C2 | Coverage Gap | MEDIUM | `spec.md:325-326`, `tasks.md:75-92` | FR-037 walking pace criterion lacked a dedicated validation task. | Add explicit continuity test task covering 1.0-1.5 m/s envelope. |

### Actions Log

- 2026-03-12: Section initialized.
- 2026-03-12: Remediated I1 by adding explicit no-plate continuation and
  poor-capture auto-pause/reposition/resume behavior to UC-12 contract.
- 2026-03-12: Remediated U1 by adding explicit 1.0-1.5 m/s walking pace
  envelope to UC-12 contract.
- 2026-03-12: Remediated C1 by adding `T067` integration test for
  auto-pause/reposition/resume behavior under poor capture quality.
- 2026-03-12: Remediated C2 by adding `T068` integration test for continuous
  scanning within walking pace envelope.

### Post-Action Findings Table

| ID | Category | Severity | Status | Notes |
|----|----------|----------|--------|-------|
| I1 | Inconsistency | HIGH | Resolved | Contract now encodes no-plate continuation and poor-capture auto-pause/resume semantics. |
| U1 | Underspecification | MEDIUM | Resolved | Contract now states 1.0-1.5 m/s operational pace envelope. |
| C1 | Coverage Gap | HIGH | Resolved | UC-12 now includes explicit poor-capture auto-pause integration test (`T067`). |
| C2 | Coverage Gap | MEDIUM | Resolved | UC-12 now includes explicit walking-pace continuity integration test (`T068`). |

---

## UC-13

### Findings Table

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| I1 | Inconsistency | HIGH | `spec.md:337-342`, `contracts/mobile-scan-session-contract.md:43-54` | `FR-041` and `FR-042` require recognized-string acceptance (jurisdiction format + confidence threshold) and deterministic multi-plate order, but the contract previously covered retry/stabilization only. | Add explicit recognized-output acceptance and prioritization-order guarantees to the US-13/14 contract. |
| C1 | Coverage Gap | HIGH | `spec.md:337-342`, `tasks.md:75-92` | UC-13 acceptance criteria for recognized-output validity and deterministic multi-plate order had no dedicated US2 verification tasks. | Add explicit UC-13 unit/fixture tests for acceptance policy and prioritization order. |
| C2 | Coverage Gap | MEDIUM | `spec.md:337-339`, `tasks.md:87-94` | `FR-041` requires active policy evaluation before final recognized output, but no standalone implementation task existed for this policy boundary. | Add an implementation task for recognized-output acceptance policy evaluation in the recognition module. |

### Actions Log

- 2026-03-12: Section initialized.
- 2026-03-12: Remediated I1 by updating US-13/14 contract guarantees to include
  recognized-output acceptance policy (jurisdiction format + confidence
  threshold) and deterministic multi-plate prioritization order.
- 2026-03-12: Remediated C1 by adding `T069` (recognized-output acceptance
  policy test) and `T070` (multi-plate prioritization order test) under US2.
- 2026-03-12: Remediated C2 by adding `T071` implementation task for recognized
  output acceptance policy evaluation.

### Post-Action Findings Table

| ID | Category | Severity | Status | Notes |
|----|----------|----------|--------|-------|
| I1 | Inconsistency | HIGH | Resolved | Contract now explicitly encodes FR-041/FR-042 acceptance and prioritization semantics. |
| C1 | Coverage Gap | HIGH | Resolved | US2 now includes dedicated tests `T069` and `T070` for UC-13-specific criteria. |
| C2 | Coverage Gap | MEDIUM | Resolved | US2 now includes explicit implementation task `T071` for the recognition acceptance boundary. |

---

## UC-14

### Findings Table

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| I1 | Inconsistency | HIGH | `spec.md:350-351`, `contracts/mobile-scan-session-contract.md:54-60` | `FR-045` requires suppression of unstable interim candidates in operator-visible outputs, but contract wording previously only stated "no false final commits" without explicit publication-channel boundary. | Add explicit contract guarantee that unstable interim candidates are never emitted on operator-visible decision channels. |
| C1 | Coverage Gap | MEDIUM | `spec.md:350-351`, `tasks.md:111-121` | UC-14 had unit/fixture stabilization tests and gate implementation, but no end-to-end task verifying interim candidates are not published to operator-visible decision stream. | Add a dedicated integration test task for interim-output suppression semantics. |
| A1 | Ambiguity | LOW | `tasks.md:119` | `T040` described suppressing unstable interim candidates, but did not explicitly bind suppression to operator-visible decision channels as defined in FR-045 language. | Tighten task wording to include operator-visible decision-channel suppression. |

### Actions Log

- 2026-03-12: Section initialized.
- 2026-03-12: Remediated I1 by updating detection/recognition contract to
  explicitly prohibit unstable interim candidate emission on operator-visible
  decision channels.
- 2026-03-12: Remediated C1 by adding `T072` integration test task for
  interim-output suppression in operator-visible decision stream.
- 2026-03-12: Remediated A1 by refining `T040` wording to explicitly include
  operator-visible decision-channel suppression boundary.

### Post-Action Findings Table

| ID | Category | Severity | Status | Notes |
|----|----------|----------|--------|-------|
| I1 | Inconsistency | HIGH | Resolved | Contract now explicitly enforces FR-045 publication-channel suppression semantics. |
| C1 | Coverage Gap | MEDIUM | Resolved | US3 now includes end-to-end interim-output suppression verification task (`T072`). |
| A1 | Ambiguity | LOW | Resolved | `T040` now clearly targets operator-visible decision channels per FR-045. |

---

## UC-15

### Findings Table

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| I1 | Inconsistency | HIGH | `spec.md:357-358`, `contracts/mobile-scan-session-contract.md:63-72` | `FR-047` requires confidence-only fallback outputs to be explicitly labeled reduced-trust when constraints are unavailable, but contract previously omitted that explicit fallback-label requirement. | Add explicit reduced-trust fallback clause to ambiguity resolution contract. |
| C1 | Coverage Gap | MEDIUM | `spec.md:412-413`, `spec.md:538-539`, `tasks.md:111-117` | `NFR-008`/`SC-010` require deterministic output across repeated equivalent runs, but tasks only covered tie-break precedence/order without explicit repeatability regression coverage. | Add dedicated deterministic repeatability regression test task for UC-15 ambiguity flow. |
| C2 | Coverage Gap | MEDIUM | `spec.md:357-358`, `tasks.md:111-117` | Reduced-trust fallback behavior had implementation coverage (`T043`) but no explicit UC-15 test task for constraints-unavailable fallback labeling. | Add unit test task for confidence-only reduced-trust fallback labeling behavior. |

### Actions Log

- 2026-03-12: Section initialized.
- 2026-03-12: Remediated I1 by updating the US-15 ambiguity contract with an
  explicit confidence-only fallback clause requiring `reduced_trust` labeling
  when jurisdiction constraints are unavailable.
- 2026-03-12: Remediated C1 by adding `T073` deterministic repeatability
  regression test for repeated equivalent ambiguity inputs.
- 2026-03-12: Remediated C2 by adding `T074` unit test for constraints-
  unavailable confidence-only fallback reduced-trust labeling.

### Post-Action Findings Table

| ID | Category | Severity | Status | Notes |
|----|----------|----------|--------|-------|
| I1 | Inconsistency | HIGH | Resolved | Contract now explicitly encodes FR-047 reduced-trust fallback labeling behavior. |
| C1 | Coverage Gap | MEDIUM | Resolved | US3 now includes explicit determinism repeatability test task (`T073`) for NFR-008/SC-010 behavior. |
| C2 | Coverage Gap | MEDIUM | Resolved | US3 now includes explicit reduced-trust fallback verification task (`T074`). |

---

## UC-16

### Findings Table

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| I1 | Inconsistency | HIGH | `spec.md:370-377`, `contracts/mobile-scan-session-contract.md:78-87` | UC-16 clarifications define explicit missing-registry and freshness-policy outcomes (`cannot_determine` / `reduced-trust`), but contract previously stated only generic offline decision behavior. | Add explicit missing-snapshot and freshness-threshold outcome clauses to US-16 contract. |
| C1 | Coverage Gap | HIGH | `spec.md:375-377`, `tasks.md:140-149` | `FR-060` requires freshness-evaluated outcomes, but no explicit US4 test task covered stale snapshot threshold behavior. | Add dedicated integration test for snapshot freshness policy outcomes. |
| C2 | Coverage Gap | MEDIUM | `spec.md:414-415`, `tasks.md:140-149` | `NFR-009` sets <=500 ms P95 local decision latency target, but US4 phase lacked explicit performance instrumentation task for this bound. | Add explicit local decision latency budget test task under US4. |
| A1 | Ambiguity | LOW | `tasks.md:149` | `T051` used "missing/expired snapshot policy" wording but did not explicitly bind to sync-metadata freshness threshold semantics from `FR-060`. | Refine `T051` wording to explicitly reference sync-metadata freshness thresholds and stale-policy outcomes. |

### Actions Log

- 2026-03-12: Section initialized.
- 2026-03-12: Remediated I1 by updating US-16 on-device matching contract with
  explicit missing-snapshot `cannot_determine` semantics and stale-snapshot
  freshness-policy outcomes (`reduced_trust` or `cannot_determine`).
- 2026-03-12: Remediated C1 by adding `T075` integration test for snapshot
  freshness threshold outcome behavior.
- 2026-03-12: Remediated C2 by adding `T076` performance instrumentation test
  for local decision latency <=500 ms P95.
- 2026-03-12: Remediated A1 by refining `T051` to explicitly reference
  sync-metadata freshness thresholds for missing/stale snapshot policy.

### Post-Action Findings Table

| ID | Category | Severity | Status | Notes |
|----|----------|----------|--------|-------|
| I1 | Inconsistency | HIGH | Resolved | US-16 contract now explicitly encodes FR-052 and FR-060 outcome semantics. |
| C1 | Coverage Gap | HIGH | Resolved | US4 now includes freshness-policy integration test task (`T075`). |
| C2 | Coverage Gap | MEDIUM | Resolved | US4 now includes explicit local decision latency budget test task (`T076`). |
| A1 | Ambiguity | LOW | Resolved | `T051` now explicitly binds stale/missing policy logic to sync metadata thresholds. |

---

## UC-17

### Findings Table

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| I1 | Inconsistency | HIGH | `spec.md:385-389`, `contracts/cloud-sync-contract.md:22-40` | UC-17 requires deterministic failure-state taxonomy with unchanged local snapshots unless full success (`FR-055/FR-056`), but failure contract previously used generic "sync marked failed" wording. | Add explicit failure-to-status mapping and no-local-mutation rule for all non-success outcomes. |
| C1 | Coverage Gap | MEDIUM | `spec.md:381-382`, `tasks.md:140-147` | `FR-053` requires both app-launch and manual sync triggers, but no explicit test task verified both trigger paths initiate sync. | Add dedicated integration test for launch + manual trigger contract. |
| C2 | Coverage Gap | MEDIUM | `spec.md:387-389`, `spec.md:544-545`, `tasks.md:140-147` | `FR-056`/`SC-013` require deterministic status taxonomy and no mixed-version mutation on non-success outcomes, but existing tests focused on atomic apply/partial rejection without full status mapping verification. | Add explicit contract test for status taxonomy mapping plus no-mutation guarantee on non-success outcomes. |

### Actions Log

- 2026-03-12: Section initialized.
- 2026-03-12: Remediated I1 by updating cloud sync failure/status contract with
  explicit status mapping (`failed_offline|failed_backend|failed_partial`) and
  explicit no-local-mutation semantics for all non-success outcomes.
- 2026-03-12: Remediated C1 by adding `T077` integration test for app-launch
  and manual-trigger sync initiation behavior.
- 2026-03-12: Remediated C2 by adding `T078` contract test for sync status
  taxonomy mapping and no local snapshot mutation on non-success outcomes.

### Post-Action Findings Table

| ID | Category | Severity | Status | Notes |
|----|----------|----------|--------|-------|
| I1 | Inconsistency | HIGH | Resolved | Cloud sync contract now explicitly matches FR-055/FR-056 failure taxonomy and no-mutation semantics. |
| C1 | Coverage Gap | MEDIUM | Resolved | US4 now includes explicit trigger-path verification task (`T077`) for launch and manual sync. |
| C2 | Coverage Gap | MEDIUM | Resolved | US4 now includes status-taxonomy/no-mutation contract test task (`T078`) supporting SC-013 behavior. |
