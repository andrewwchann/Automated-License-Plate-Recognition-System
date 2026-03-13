# Data Model: ALPR System Workflows (UC-01 to UC-26)

## Part I - Admin Portal Workflows (UC-01 to UC-09)


### Overview

The current batch centers on jurisdiction-scoped registry management,
privileged admin workflows, immutable audit history, and exportable
enforcement data. The model below reflects the validated specification plus
accepted clarifications for `UC-01.md` through `UC-09.md`. The backend remains
the source of truth for registry versions and jurisdiction rules so later
operator/mobile batches can consume those resources without changing their
ownership model, but mobile-specific clients and session models are out of
scope here.

### Entities

#### UserAccount

- **Purpose**: authenticated human user with either `ADMIN` or `OPERATOR`
  role.
- **Fields**:
  - `id` (UUID)
  - `email` (unique, normalized)
  - `display_name`
  - `role` (`ADMIN`, `OPERATOR`)
  - `status` (`ACTIVE`, `DISABLED`)
  - `mfa_enabled` (boolean)
  - `created_at`
  - `updated_at`
  - `last_login_at`
- **Validation**:
  - email must be unique
  - self-role change is blocked in the user-management workflow
  - at least one `ADMIN` must remain in the system

#### AuthSession

- **Purpose**: tracks authenticated session state for web admin access.
- **Fields**:
  - `id` (UUID)
  - `user_id` -> `UserAccount.id`
  - `issued_at`
  - `expires_at`
  - `revoked_at` (nullable)
  - `client_type` (`ADMIN_WEB`)
  - `client_metadata`
- **Validation**:
  - only active, unrevoked sessions grant access
  - failed or unknown login attempts do not create sessions

#### Jurisdiction

- **Purpose**: scope boundary for registry records and rule sets.
- **Fields**:
  - `id` (UUID)
  - `code` (unique short code)
  - `name`
  - `status` (`ACTIVE`, `INACTIVE`)
  - `current_constraint_set_id` (nullable)
  - `current_format_rule_set_id` (nullable)

#### JurisdictionConstraintSet

- **Purpose**: active allowed-character and forbidden-substitution policy.
- **Fields**:
  - `id` (UUID)
  - `jurisdiction_id` -> `Jurisdiction.id`
  - `allowed_characters` (set)
  - `forbidden_substitution_groups` (array of symmetric groups)
  - `sync_status` (`SYNCED`, `PENDING_SYNC`)
  - `version`
  - `effective_at`
  - `updated_by`
- **Validation**:
  - each character in a substitution group must exist in `allowed_characters`
  - save is blocked on conflicts with active format rules

#### JurisdictionFormatRuleSet

- **Purpose**: active plate length and format policy for a jurisdiction.
- **Fields**:
  - `id` (UUID)
  - `jurisdiction_id` -> `Jurisdiction.id`
  - `min_length`
  - `max_length`
  - `patterns` (1..10 structured token patterns)
  - `sync_status` (`SYNCED`, `PENDING_SYNC`)
  - `version`
  - `effective_at`
  - `updated_by`
- **Validation**:
  - `min_length <= max_length`
  - patterns use supported token syntax
  - patterns must be consistent with active constraint sets
  - normalized plate value is valid if it matches at least one active pattern

#### AuthorizedPlateRecord

- **Purpose**: canonical authorized plate and metadata used for matching.
- **Fields**:
  - `id` (UUID)
  - `jurisdiction_id` -> `Jurisdiction.id`
  - `normalized_plate`
  - `permit_type` (nullable)
  - `expiry_date` (nullable)
  - `zone` (nullable)
  - `notes` (nullable)
  - `source_version_id` -> `RegistryVersion.id`
  - `created_at`
  - `updated_at`
- **Validation**:
  - uniqueness on `(jurisdiction_id, normalized_plate)`
  - stored plate uses canonical normalization rules
  - invalid metadata rejects the full row during upload validation

#### RegistryUpload

- **Purpose**: captures one registry upload or update attempt before or after
  commit.
- **Fields**:
  - `id` (UUID)
  - `jurisdiction_id` -> `Jurisdiction.id`
  - `mode` (`REPLACE`, `MERGE`)
  - `status` (`UPLOADED`, `PARSED`, `REVIEW_READY`, `COMMITTED`, `CANCELLED`,
    `FAILED`, `UNKNOWN`)
  - `uploaded_by`
  - `source_file_name`
  - `source_file_uri`
  - `row_count`
  - `accepted_count`
  - `rejected_count`
  - `duplicate_resolution_summary`
  - `created_at`
  - `updated_at`
- **Validation**:
  - exactly one jurisdiction is required
  - file types limited to CSV/XLSX
  - row count limited to 10,000

#### RegistryUploadRowResult

- **Purpose**: row-level review, normalization, and rejection detail.
- **Fields**:
  - `id` (UUID)
  - `upload_id` -> `RegistryUpload.id`
  - `row_reference`
  - `raw_plate`
  - `normalized_plate` (nullable)
  - `normalized_before` (nullable)
  - `normalized_after` (nullable)
  - `status` (`ACCEPTED`, `REJECTED`)
  - `rejection_reason` (nullable)
  - `normalization_changed` (boolean)
  - `metadata_snapshot`
- **Validation**:
  - rejected rows always include `row_reference` and `rejection_reason`
  - accepted rows that change under normalization carry before/after values

#### RegistryVersion

- **Purpose**: committed version boundary for authorized-plate state.
- **Fields**:
  - `id` (UUID)
  - `jurisdiction_id` -> `Jurisdiction.id`
  - `version_label`
  - `committed_by`
  - `committed_at`
  - `source_upload_id` -> `RegistryUpload.id`
  - `change_summary`
  - `status` (`ACTIVE`, `SUPERSEDED`)
- **Validation**:
  - created only on successful commit
  - failed commits do not create a new version
  - published registry versions remain queryable for history review and future
    downstream consumer synchronization

#### EnforcementRecord

- **Purpose**: queryable enforcement dataset used for review and export.
- **Fields**:
  - `id` (UUID)
  - `record_type` (`SCAN_EVENT`, `POTENTIAL_VIOLATION`)
  - `recognized_plate`
  - `normalized_plate`
  - `status`
  - `captured_at`
  - `confidence`
  - `location` (policy-controlled)
  - `jurisdiction_id` (nullable)
  - `evidence_metadata`
  - `redaction_applied` (boolean)
- **Validation**:
  - redaction policy may hide exact location and evidence content
  - list and export filters operate on permitted fields only
  - record ingestion provenance may come from later downstream workflows, but
    review and export behavior is defined in this batch

#### AuditLogEntry

- **Purpose**: immutable security and activity record.
- **Fields**:
  - `id` (UUID)
  - `actor_user_id` (nullable for failed-login context)
  - `action_type`
  - `target_type`
  - `target_id`
  - `summary`
  - `before_state` (nullable/redacted)
  - `after_state` (nullable/redacted)
  - `created_at`
  - `metadata`
  - `redaction_applied` (boolean)
- **Validation**:
  - immutable after creation
  - restricted fields are redacted with explicit indication

#### ExportJob

- **Purpose**: tracks generation and download lifecycle for event or violation
  exports.
- **Fields**:
  - `id` (UUID)
  - `requested_by`
  - `export_type` (`EVENTS`, `VIOLATIONS`, `BOTH`)
  - `format` (`CSV`, `XLSX`)
  - `filters_snapshot`
  - `status` (`QUEUED`, `PROCESSING`, `READY`, `FAILED`, `EXPIRED`)
  - `result_file_uri` (nullable)
  - `ready_at` (nullable)
  - `expires_at`
  - `failure_reason` (nullable)
  - `created_at`
- **Validation**:
  - empty results warn before a headers-only file is generated
  - `BOTH` exports keep separate datasets in one export outcome
  - restricted columns remain present with redacted values

### Relationships

- `UserAccount` 1:N `AuthSession`
- `UserAccount` 1:N `AuditLogEntry`
- `UserAccount` 1:N `ExportJob`
- `Jurisdiction` 1:N `AuthorizedPlateRecord`
- `Jurisdiction` 1:N `RegistryUpload`
- `Jurisdiction` 1:N `RegistryVersion`
- `Jurisdiction` 1:N `JurisdictionConstraintSet`
- `Jurisdiction` 1:N `JurisdictionFormatRuleSet`
- `Jurisdiction` 1:N `EnforcementRecord`
- `RegistryUpload` 1:N `RegistryUploadRowResult`
- `RegistryUpload` 0..1 -> `RegistryVersion` on successful commit
- `RegistryVersion` 1:N `AuthorizedPlateRecord`

### State Transitions

#### RegistryUpload

- `UPLOADED` -> `PARSED`
- `PARSED` -> `REVIEW_READY`
- `REVIEW_READY` -> `COMMITTED`
- `REVIEW_READY` -> `CANCELLED`
- `PARSED` or `REVIEW_READY` -> `FAILED`
- any in-flight state -> `UNKNOWN` when commit outcome cannot be confirmed

#### ExportJob

- `QUEUED` -> `PROCESSING`
- `PROCESSING` -> `READY`
- `PROCESSING` -> `FAILED`
- `READY` -> `EXPIRED` after 24 hours

## Part II - Operator Workflows (UC-10 to UC-17)


### Entity: OperatorSession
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

### Entity: ScanSession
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

### Entity: FrameReadCandidate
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

### Entity: StabilizedPlateRead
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

### Entity: JurisdictionConstraintSnapshot
- Purpose: Local constraint dataset used for normalization + ambiguity resolution.
- Fields:
  - `snapshot_version` (string)
  - `snapshot_hash` (string)
  - `jurisdiction_id` (string)
  - `format_rules` (json)
  - `allowed_chars` (json)
  - `updated_at` (datetime)
  - `is_active` (bool)

### Entity: AuthorizedRegistrySnapshot
- Purpose: Local authorized plate dataset for on-device matching.
- Fields:
  - `snapshot_version` (string)
  - `snapshot_hash` (string)
  - `jurisdiction_id` (string)
  - `records` (json/normalized table)
  - `updated_at` (datetime)
  - `is_active` (bool)

### Entity: MatchDecision
- Purpose: On-device outcome for recognized read.
- Fields:
  - `decision_id` (UUID)
  - `read_id` (UUID, FK -> StabilizedPlateRead)
  - `decision` (enum: `authorized|potential_violation|cannot_determine`)
  - `registry_snapshot_version` (string, nullable)
  - `constraint_snapshot_version` (string, nullable)
  - `decided_at` (datetime)

### Entity: QueuedUploadEvent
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

### Entity: SyncTransaction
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

### Relationships Summary
- `OperatorSession 1..* ScanSession`
- `ScanSession 1..* FrameReadCandidate`
- `ScanSession 1..* StabilizedPlateRead`
- `StabilizedPlateRead 1..1 MatchDecision`
- `StabilizedPlateRead 0..* QueuedUploadEvent`
- Active `AuthorizedRegistrySnapshot` and `JurisdictionConstraintSnapshot` are global inputs to matching/ambiguity logic.
- Active snapshot pair MUST share a compatible version/hash pair before activation.

## Part III - Local Enforcement and Compliance (UC-18 to UC-26)


### Overview

This batch models the lifecycle that begins after a plate has already been
recognized: local registry comparison, authorized or violation outcome,
evidence capture, queued upload, reviewer access to uploaded records, and the
cross-cutting audit and retention controls that govern those records.

### Entity: LocalAuthorizedRegistrySnapshot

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

### Entity: RecognizedPlateInput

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

### Entity: MatchDecision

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

### Entity: PotentialViolationRecord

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

### Entity: ViolationEvidenceBundle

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

### Entity: QueuedViolationUpload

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

### Entity: UploadedViolationRecord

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

### Entity: ReviewerAccessSession

- **Purpose**: Authenticated reviewer access context for violation review.
- **Fields**:
  - `session_id` (UUID, required)
  - `reviewer_id` (UUID/string, required)
  - `authorization_state` (enum: `authorized|unauthorized`, required)
  - `issued_at` (datetime, required)
  - `expires_at` (datetime, required)
- **Validation rules**:
  - only `authorized` sessions may retrieve uploaded violations

### Entity: AuditEntry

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

### Entity: RetentionPolicyRule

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

### Entity: RetentionEnforcementRun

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

### Relationships Summary

- `RecognizedPlateInput 1..1 MatchDecision`
- `MatchDecision 0..1 PotentialViolationRecord`
- `PotentialViolationRecord 1..1 ViolationEvidenceBundle`
- `PotentialViolationRecord 0..1 QueuedViolationUpload`
- `PotentialViolationRecord 0..1 UploadedViolationRecord`
- `ReviewerAccessSession` gates access to `UploadedViolationRecord`
- `RetentionPolicyRule 1..* RetentionEnforcementRun`
- `AuditEntry` may reference access events, uploads, review access, or
  administrative policy actions
