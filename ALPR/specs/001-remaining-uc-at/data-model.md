# Data Model: UC-18 to UC-26

## Overview

This batch models the lifecycle that begins after a plate has already been
recognized: local registry comparison, authorized or violation outcome,
evidence capture, queued upload, reviewer access to uploaded records, and the
cross-cutting audit and retention controls that govern those records.

## Entity: LocalAuthorizedRegistrySnapshot

- **Purpose**: Active locally stored authorized-plate dataset used for
  on-device authorized/not-authorized decisions.
- **Fields**:
  - `snapshot_version` (string, required)
  - `snapshot_hash` (string, required)
  - `jurisdiction_id` (string, required)
  - `status` (enum: `active|missing|corrupted|stale`, required)
  - `normalized_plate_index` (set/map of canonical plate values, required)
  - `synced_at` (datetime, nullable)
- **Validation rules**:
  - comparisons use canonical jurisdiction-aware normalization
  - only `active` snapshots may drive a definitive authorized/not-authorized
    outcome

## Entity: RecognizedPlateInput

- **Purpose**: Normalized local input used for post-recognition matching.
- **Fields**:
  - `input_id` (UUID, required)
  - `raw_plate_text` (string, required)
  - `normalized_plate_text` (string, required)
  - `jurisdiction_id` (string, nullable)
  - `recognized_at` (datetime, required)
  - `source_session_id` (UUID, required)
- **Validation rules**:
  - `normalized_plate_text` must be derived using the same rule set as the
    active registry snapshot

## Entity: MatchDecision

- **Purpose**: Local outcome for one recognized plate.
- **Fields**:
  - `decision_id` (UUID, required)
  - `recognized_input_id` (UUID, FK -> `RecognizedPlateInput`)
  - `decision` (enum: `authorized|unauthorized|unresolved`, required)
  - `registry_snapshot_version` (string, nullable)
  - `decision_reason` (enum: `matched|not_found|registry_missing|registry_corrupted|registry_unreadable`, required)
  - `decided_at` (datetime, required)
- **Validation rules**:
  - `authorized` and `unauthorized` require an `active` registry snapshot
  - `unresolved` is required when registry state cannot safely support matching

## Entity: PotentialViolationRecord

- **Purpose**: Locally stored violation candidate created only after an
  unauthorized decision.
- **Fields**:
  - `violation_id` (UUID, required)
  - `match_decision_id` (UUID, FK -> `MatchDecision`)
  - `state` (enum: `draft|stored|queued|uploading|uploaded|reviewable|failed`, required)
  - `plate_text` (string, required)
  - `created_at` (datetime, required)
  - `last_updated_at` (datetime, required)
  - `incomplete_evidence` (boolean, required)
  - `failure_reason` (string, nullable)
- **State transitions**:
  - `draft -> stored`
  - `stored -> queued|uploading`
  - `queued -> uploading|failed`
  - `uploading -> uploaded|queued|failed`
  - `uploaded -> reviewable`

## Entity: ViolationEvidenceBundle

- **Purpose**: Supporting proof attached to one potential or uploaded
  violation.
- **Fields**:
  - `evidence_bundle_id` (UUID, required)
  - `violation_id` (UUID, FK -> `PotentialViolationRecord`)
  - `plate_crop_uri` (string, nullable)
  - `scene_image_uri` (string, nullable)
  - `captured_at` (datetime, nullable)
  - `recognition_confidence` (decimal, nullable)
  - `location` (string/geo value, nullable)
  - `missing_elements` (set of enum values: `plate_crop|scene_image|timestamp|confidence|location`)
  - `association_status` (enum: `complete|incomplete|association_failed`, required)
- **Validation rules**:
  - missing elements must be explicit rather than inferred
  - evidence from one violation may not be associated with another violation

## Entity: QueuedViolationUpload

- **Purpose**: Durable local upload queue record for one stored violation.
- **Fields**:
  - `queue_entry_id` (UUID, required)
  - `violation_id` (UUID, FK -> `PotentialViolationRecord`)
  - `upload_state` (enum: `pending|retrying|acknowledged|rejected|failed`, required)
  - `retry_count` (integer, required)
  - `last_attempt_at` (datetime, nullable)
  - `acknowledged_at` (datetime, nullable)
  - `backend_reference` (string, nullable)
- **Validation rules**:
  - only `acknowledged` entries may transition the violation to `uploaded`
  - interrupted transfers return to `pending` or `retrying`, not `acknowledged`

## Entity: UploadedViolationRecord

- **Purpose**: Backend-owned stored representation of an uploaded violation and
  its evidence availability state.
- **Fields**:
  - `uploaded_violation_id` (UUID, required)
  - `source_violation_id` (UUID, required)
  - `plate_text` (string, required)
  - `uploaded_at` (datetime, required)
  - `evidence_completeness` (enum: `complete|incomplete`, required)
  - `available_evidence` (set, required)
  - `status` (enum: `available_for_review|retained|archived|deleted`, required)
- **Validation rules**:
  - reviewer-facing completeness must match the uploaded evidence bundle state

## Entity: ReviewerAccessSession

- **Purpose**: Authenticated reviewer access context for violation review.
- **Fields**:
  - `session_id` (UUID, required)
  - `reviewer_id` (UUID/string, required)
  - `authorization_state` (enum: `authorized|unauthorized`, required)
  - `issued_at` (datetime, required)
  - `expires_at` (datetime, required)
- **Validation rules**:
  - only `authorized` sessions may retrieve uploaded violations

## Entity: AuditEntry

- **Purpose**: Persistent accountability record for access events and
  administrative actions.
- **Fields**:
  - `audit_entry_id` (UUID, required)
  - `actor_id` (UUID/string, nullable)
  - `action_type` (string, required)
  - `target_resource` (string, required)
  - `outcome` (enum: `success|failure|not_audited`, required)
  - `created_at` (datetime, required)
  - `details` (map/object, nullable)
- **Validation rules**:
  - `not_audited` is used only when the underlying action completed but audit
    recording failed and that failure must remain explicit

## Entity: RetentionPolicyRule

- **Purpose**: Policy definition controlling retention or minimization for a
  data category.
- **Fields**:
  - `policy_id` (UUID, required)
  - `data_category` (enum: `violation|evidence|audit`, required)
  - `retention_action` (enum: `delete|archive`, required)
  - `retention_window` (duration/config reference, required)
  - `allowed_fields` (set, required)
  - `status` (enum: `active|superseded`, required)
- **Validation rules**:
  - only `active` policies may drive current enforcement
  - allowed fields govern minimization at write time

## Entity: RetentionEnforcementRun

- **Purpose**: One execution of retention/minimization enforcement.
- **Fields**:
  - `run_id` (UUID, required)
  - `policy_id` (UUID, FK -> `RetentionPolicyRule`)
  - `started_at` (datetime, required)
  - `completed_at` (datetime, nullable)
  - `result` (enum: `success|failed|partial_prevented`, required)
  - `affected_record_count` (integer, required)
  - `failure_reason` (string, nullable)
- **Validation rules**:
  - failed runs must not leave records partially deleted or silently corrupted

## Relationships Summary

- `RecognizedPlateInput 1..1 MatchDecision`
- `MatchDecision 0..1 PotentialViolationRecord`
- `PotentialViolationRecord 1..1 ViolationEvidenceBundle`
- `PotentialViolationRecord 0..1 QueuedViolationUpload`
- `PotentialViolationRecord 0..1 UploadedViolationRecord`
- `ReviewerAccessSession` gates access to `UploadedViolationRecord`
- `RetentionPolicyRule 1..* RetentionEnforcementRun`
- `AuditEntry` may reference access events, uploads, review access, or
  administrative policy actions
