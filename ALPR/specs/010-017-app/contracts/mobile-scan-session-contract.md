# Contract: Mobile Scan Session and On-Device Decision Flow

## Scope
Covers UC-11 through UC-16 runtime interactions at the mobile app boundary.

## Session Start Contract (US-11)
- Trigger: Operator taps `Start Session`.
- Idempotency:
  - While startup is in progress, duplicate `Start Session` taps MUST be
    ignored and MUST NOT create additional sessions.
- Preconditions:
  - Authenticated operator session.
  - Required permissions available, or permission prompt flow invoked.
  - Required local snapshot data available for scan workflow entry.
- Success response contract:
  - `scan_session.state = active`
  - Live camera feed active.
  - Detection pipeline initialized.
  - Active scanning UI shows: scanning state, camera feed state, session state.
- Failure response contract:
  - `scan_session.state = failed`
  - `failure_reason` in `{permission_denied, camera_init_failure, engine_init_failure, camera_resource_conflict, network_unavailable_for_auth, incompatible_device}`.
  - UI displays actionable recovery guidance.
  - Repeated permission denial remains blocked-start and routes to a
    deterministic remediation path.
  - Camera resource conflict remains blocked-start and exposes explicit retry
    guidance.

## Continuous Scan Contract (US-12)
- While `scan_session.state = active` and app foregrounded:
  - Frame ingestion and recognition run continuously.
  - Expected operating pace envelope is normal walking speed (1.0-1.5 m/s).
  - No manual capture action required.
  - If no plate is detected in a frame window, scanning continues without
    prompting manual capture.
  - If capture quality degrades, system auto-pauses with reposition/resume
    guidance and returns to active scanning when quality criteria recover.
- If app backgrounded:
  - Session transitions to `paused`.
  - Resume path returns to deterministic resume-ready state and then to `active`
    when foregrounded per session policy.

## Detection + Recognition Contract (US-13/14)
- Input: camera frame stream.
- Output:
  - `StabilizedPlateRead` with status `recognized|unresolved|discarded`.
- Guarantees:
  - `recognized` output requires both:
    - jurisdiction-format validity against active constraint snapshot, and
    - OCR confidence meeting active policy threshold.
  - Multi-plate prioritization order is deterministic:
    1) highest tracking stability,
    2) nearest apparent plate region.
  - Motion stabilization required before final recognized output.
  - Recognition retry window is bounded to up to 15 frames or 1.0 second while
    plate remains in view.
  - Stabilization requires 10-15 frame window with >=70% candidate consensus
    before final commit.
  - Unstable/insufficient windows do not produce false final commits.
  - Unstable interim candidates MUST NOT be emitted on operator-visible
    decision channels; only stabilized final outputs may be published.

## Ambiguity Resolution Contract (US-15)
- Given ambiguous OCR candidates:
  - Apply jurisdiction constraints (if available).
  - If jurisdiction constraints are unavailable, use confidence-only fallback
    and label output as `reduced_trust`.
  - Rank valid candidates by confidence.
  - Apply deterministic tie-break order:
    1) template fit,
    2) position-specific class preference,
    3) lexical fallback.
  - Equivalent input candidates and constraints MUST yield identical selected
    output across repeated runs.
- If no valid candidate remains:
  - Mark status `unresolved`.

## On-Device Matching Contract (US-16)
- For `recognized` read:
  - Match against active local registry snapshot.
  - Emit decision: `authorized|potential_violation|cannot_determine`.
  - If required local registry snapshot is missing, decision MUST be
    `cannot_determine`.
  - Snapshot freshness MUST be evaluated against sync metadata thresholds; stale
    data outcomes MUST be labeled `reduced_trust` or `cannot_determine` per
    policy.
- Connectivity behavior:
  - If offline, decision still produced from local data when available.
  - Evidence/events queued for deferred upload.
  - Deferred uploads MUST retry automatically with bounded backoff while
    preserving queue consistency.
  - Queued events/evidence MUST persist across app restarts until successful
    upload.
  - Queue-capacity behavior preserves newest decision-critical events and
    surfaces queue-capacity status when retention pressure occurs.
  - Local on-device decision latency target is <=500 ms P95 when required local
    snapshots are available.
