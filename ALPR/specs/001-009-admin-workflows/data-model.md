# Data Model: Admin Portal Registry Operations

## Overview

The current batch centers on jurisdiction-scoped registry management,
privileged admin workflows, immutable audit history, and exportable
enforcement data. The model below reflects the validated specification plus
accepted clarifications for `UC-01.md` through `UC-09.md`. The backend remains
the source of truth for registry versions and jurisdiction rules so later
operator/mobile batches can consume those resources without changing their
ownership model, but mobile-specific clients and session models are out of
scope here.

## Entities

### UserAccount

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

### AuthSession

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

### Jurisdiction

- **Purpose**: scope boundary for registry records and rule sets.
- **Fields**:
  - `id` (UUID)
  - `code` (unique short code)
  - `name`
  - `status` (`ACTIVE`, `INACTIVE`)
  - `current_constraint_set_id` (nullable)
  - `current_format_rule_set_id` (nullable)

### JurisdictionConstraintSet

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

### JurisdictionFormatRuleSet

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

### AuthorizedPlateRecord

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

### RegistryUpload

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

### RegistryUploadRowResult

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

### RegistryVersion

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

### EnforcementRecord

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

### AuditLogEntry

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

### ExportJob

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

## Relationships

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

## State Transitions

### RegistryUpload

- `UPLOADED` -> `PARSED`
- `PARSED` -> `REVIEW_READY`
- `REVIEW_READY` -> `COMMITTED`
- `REVIEW_READY` -> `CANCELLED`
- `PARSED` or `REVIEW_READY` -> `FAILED`
- any in-flight state -> `UNKNOWN` when commit outcome cannot be confirmed

### ExportJob

- `QUEUED` -> `PROCESSING`
- `PROCESSING` -> `READY`
- `PROCESSING` -> `FAILED`
- `READY` -> `EXPIRED` after 24 hours
