# Data Model: US-10 to US-17

## Entity: OperatorSession
- Purpose: Authenticated operator runtime context for startup and scanning workflows.
- Fields:
  - `session_id` (UUID, required)
  - `operator_id` (string, required)
  - `device_id` (string, required)
  - `auth_state` (enum: `authenticated|unauthenticated`, required)
  - `created_at` (datetime, required)
  - `last_active_at` (datetime, required)
- Validation rules:
  - Session must be `authenticated` before scanning start.

## Entity: ScanSession
- Purpose: Active scanning lifecycle for US-11/12.
- Fields:
  - `scan_session_id` (UUID, required)
  - `operator_session_id` (UUID, FK -> OperatorSession)
  - `state` (enum: `starting|active|paused|stopped|failed`, required)
  - `started_at` (datetime, nullable)
  - `ended_at` (datetime, nullable)
  - `failure_reason` (enum: `permission_denied|camera_init_failure|engine_init_failure|camera_resource_conflict|network_unavailable_for_auth|incompatible_device`, nullable)
- State transitions:
  - `starting -> active` (camera + pipeline initialized)
  - `starting -> failed` (permission/camera/engine failure)
  - `active -> paused` (background/interrupt)
  - `paused -> active` (resume)
  - `active|paused -> stopped`

## Entity: FrameReadCandidate
- Purpose: Per-frame/per-window detection + OCR candidates.
- Fields:
  - `candidate_id` (UUID)
  - `scan_session_id` (UUID, FK -> ScanSession)
  - `frame_ts` (datetime)
  - `plate_bbox` (json geometry)
  - `ocr_text` (string)
  - `ocr_confidence` (float 0..1)
  - `detection_confidence` (float 0..1)
  - `stability_window_id` (UUID, nullable)

## Entity: StabilizedPlateRead
- Purpose: Stable finalized read for US-14/15 and downstream matching.
- Fields:
  - `read_id` (UUID)
  - `scan_session_id` (UUID, FK -> ScanSession)
  - `final_plate_text` (string, nullable when unresolved)
  - `status` (enum: `recognized|unresolved|discarded`)
  - `confidence_score` (float 0..1, nullable)
  - `source_candidates` (array<UUID>)
  - `created_at` (datetime)
- Validation rules:
  - `recognized` requires non-empty `final_plate_text`.
  - `unresolved|discarded` may have null `final_plate_text`.

## Entity: JurisdictionConstraintSnapshot
- Purpose: Local constraint dataset used for normalization + ambiguity resolution.
- Fields:
  - `snapshot_version` (string)
  - `snapshot_hash` (string)
  - `jurisdiction_id` (string)
  - `format_rules` (json)
  - `allowed_chars` (json)
  - `updated_at` (datetime)
  - `is_active` (bool)

## Entity: AuthorizedRegistrySnapshot
- Purpose: Local authorized plate dataset for on-device matching.
- Fields:
  - `snapshot_version` (string)
  - `snapshot_hash` (string)
  - `jurisdiction_id` (string)
  - `records` (json/normalized table)
  - `updated_at` (datetime)
  - `is_active` (bool)

## Entity: MatchDecision
- Purpose: On-device outcome for recognized read.
- Fields:
  - `decision_id` (UUID)
  - `read_id` (UUID, FK -> StabilizedPlateRead)
  - `decision` (enum: `authorized|potential_violation|cannot_determine`)
  - `registry_snapshot_version` (string, nullable)
  - `constraint_snapshot_version` (string, nullable)
  - `decided_at` (datetime)

## Entity: QueuedUploadEvent
- Purpose: Deferred evidence/event upload during offline or degraded connectivity.
- Fields:
  - `event_id` (UUID)
  - `read_id` (UUID, FK -> StabilizedPlateRead)
  - `payload` (json)
  - `upload_state` (enum: `queued|retrying|uploaded|failed`)
  - `retry_count` (int)
  - `last_attempt_at` (datetime, nullable)
  - `retention_priority` (enum: `critical|normal`)
  - `discard_reason` (enum: `none|capacity_pressure|policy_trim`, default `none`)
  - `queue_state_reason` (string, nullable)
  - `persisted_across_restart` (bool)

## Entity: SyncTransaction
- Purpose: US-17 synchronization attempt tracking for registry+constraints.
- Fields:
  - `sync_id` (UUID)
  - `trigger` (enum: `launch|manual`)
  - `registry_fetch` (enum: `success|failed|not_started`)
  - `constraints_fetch` (enum: `success|failed|not_started`)
  - `registry_snapshot_hash` (string, nullable)
  - `constraints_snapshot_hash` (string, nullable)
  - `compatibility_check` (enum: `pass|fail|not_run`)
  - `sync_status` (enum: `success|failed_offline|failed_backend|failed_partial`)
  - `retry_count` (int, default 0)
  - `backoff_ms` (int, nullable)
  - `applied` (bool)
  - `started_at` (datetime)
  - `completed_at` (datetime, nullable)
- Validation rules:
  - `applied=true` only when both fetch states are `success` and validation passes.
  - `applied=true` requires `compatibility_check=pass`.
  - `sync_status=success` requires both fetch states `success` and `applied=true`.
  - `sync_status=failed_partial` when only one dataset fetch succeeds.

## Relationships Summary
- `OperatorSession 1..* ScanSession`
- `ScanSession 1..* FrameReadCandidate`
- `ScanSession 1..* StabilizedPlateRead`
- `StabilizedPlateRead 1..1 MatchDecision`
- `StabilizedPlateRead 0..* QueuedUploadEvent`
- Active `AuthorizedRegistrySnapshot` and `JurisdictionConstraintSnapshot` are global inputs to matching/ambiguity logic.
- Active snapshot pair MUST share a compatible version/hash pair before activation.
