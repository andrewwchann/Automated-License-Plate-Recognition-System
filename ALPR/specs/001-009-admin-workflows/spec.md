# Feature Specification: Admin Portal Registry Operations

**Feature Branch**: `001-009-admin-workflows`  
**Created**: 2026-03-11  
**Status**: Draft  
**Input**: User description: "specify use cases 1-9 from UC-01.md to UC-09.md
which turns them it into a more detailed specification, including functional
requirements. Do it within this branch, do not create a new branch."

## User Scenarios & Testing *(mandatory)*

**Canonical Artifact Rule**: Repository-level use case documents live in
`/UC_Scenarios/UC-XX.md`. Matching acceptance test documents live in
`/AT/AT-XX.md` and reuse the same zero-padded `XX` identifier. When this spec
extends an existing workflow, use those files as source context.

**Consulted Source Context**: `UC_Scenarios/UC-01.md` through
`UC_Scenarios/UC-09.md`, and `AT/AT-01.md` through `AT/AT-09.md`

## Clarifications

### Session 2026-03-11

- Q: What is the MFA policy for Admin login in UC-01? → A: MFA is optional and
  not required for Admin login.
- Q: How should authenticated non-admin users be handled when they try to enter
  admin workflows in UC-01? → A: Show an insufficient-permissions message, then
  redirect them to a non-admin landing page.
- Q: Which login-related admin access events must be audited in UC-01? → A:
  Audit successful admin logins and denied admin-access attempts.
- Q: When should invalid-credential login failures be audited in UC-01? → A:
  Audit them only when they cross a suspicious threshold or other
  security-alert condition.
- Q: What is the failed-login lockout policy in UC-01? → A: No account
  lockout; users can retry indefinitely.
- Q: In UC-02, how should merge matching scope authorized plate records? → A:
  Match by normalized plate within the selected jurisdiction.
- Q: In UC-02, what records should `Replace` mode overwrite? → A: Only records
  in the selected jurisdiction.
- Q: In UC-02, is jurisdiction selection required for every upload? → A: Yes,
  every upload must specify exactly one target jurisdiction.
- Q: In UC-02, how should mixed-validity uploads be handled? → A: Send them to
  review and let the admin choose commit-valid-rows or cancel.
- Q: In UC-02, how should duplicate normalized plates inside the uploaded file
  be resolved? → A: Use the last occurrence in the uploaded file.
- Q: In UC-02, what happens to registry version history when commit fails? → A:
  No new registry version record is created.
- Q: In UC-02, how should the system recover from a network interruption or
  timeout during upload or commit? → A: Mark status as unknown, require version
  history check, and re-upload if no new version exists.
- Q: In UC-02, how strict should column-header mapping be? → A: Require an
  exact or clearly mapped `plate` column and allow documented aliases for
  optional metadata columns.
- Q: In UC-02, what is the maximum upload size? → A: Up to 10,000 rows per
  upload.
- Q: In UC-02, how quickly must a supported upload reach the review summary? →
  A: Within 30 seconds for uploads up to 10,000 rows.
- Q: In UC-02, how are rows with invalid metadata handled? → A: Reject the
  entire row when any metadata field in that row is invalid.
- Q: In UC-03, what record types appear in the Enforcement Data section? → A:
  Both scan events and potential violations, filterable by record type.
- Q: In UC-03, which viewing actions must be audited? → A: Audit record
  detail-view opens, but not routine list-view loads.
- Q: In UC-03, how should restricted evidence be shown? → A: Show metadata
  only and redact images and exact location.
- Q: In UC-03, how should large result sets be navigated? → A: Use explicit
  pagination for large result sets.
- Q: In UC-03, how should backend list-query failures recover? → A: Show an
  error state with a retry action and preserve the current filters or context.
- Q: In UC-04, how should dash handling work during normalization? → A: Remove
  dashes by default, but preserve or enforce them when the active jurisdiction
  format rules explicitly require dash placement.
- Q: In UC-04, how detailed should rejected-row reporting be? → A: Show each
  rejected row with a row reference and rejection reason.
- Q: In UC-04, should strict whole-upload rejection still exist? → A: No.
  Mixed-validity uploads always go to review, and the admin chooses whether to
  commit valid rows only or cancel.
- Q: In UC-04, how should enforcement matching compare plate values? → A: Apply
  the same canonical normalization rules used for stored registry plates
  before comparison.
- Q: In UC-04, how should normalization changes be shown for accepted rows? →
  A: Show each changed accepted row with its row reference and before/after
  normalized value.
- Q: In UC-05, how are conflicts with active format rules handled? → A: They
  are blocking errors; the save is blocked until the conflict is resolved.
- Q: In UC-05, can admins create new jurisdictions in this workflow? → A: No.
  This workflow edits existing jurisdictions only.
- Q: In UC-05, how are forbidden substitutions modeled? → A: As symmetric
  unordered groups or pairs.
- Q: In UC-05, what characters may appear in a forbidden substitution group? →
  A: Every character in the group must already be in the allowed character set.
- Q: In UC-05, how is delayed sync handled after a successful save? → A: The
  save succeeds, the configuration is marked pending sync, and that status is
  shown to the admin.
- Q: In UC-06, what pattern language do admins use? → A: Structured token
  templates such as `L` and `D`, not raw regex.
- Q: In UC-06, what plate form do format rules evaluate? → A: The normalized
  plate form.
- Q: In UC-06, how many active patterns may a jurisdiction have? → A: Up to
  10 active patterns.
- Q: In UC-06, how is delayed sync handled after a successful save? → A: The
  save succeeds, the rule set is marked pending sync, and that status is shown
  to the admin.
- Q: In UC-06, how many active patterns must a plate satisfy? → A: At least
  one active pattern.
- Q: In UC-07, when do role changes take effect? → A: On the affected user's
  next login.
- Q: In UC-07, does this workflow create new user accounts? → A: No. It manages
  roles for existing user accounts only.
- Q: In UC-07, can Admins demote themselves? → A: No. Admins can never change
  their own role through this workflow.
- Q: In UC-07, which role-management actions are audited? → A: Successful role
  changes only.
- Q: In UC-07, how is next-login enforcement communicated after save? → A: The
  acting Admin sees a confirmation that the role change applies on the affected
  user's next login.
- Q: In UC-08, which viewing actions are audited? → A: Audit detail-view opens
  only for audit entries and registry versions.
- Q: In UC-08, how are audit/version details shown? → A: Show before/after
  values when available; otherwise show a structured change summary.
- Q: In UC-08, what should registry version details show? → A: A summarized
  diff and key metadata, not a full raw snapshot dump.
- Q: In UC-08, how are invalid filters handled? → A: Keep the last valid
  results visible and show a validation message.
- Q: In UC-08, how are restricted audit or version details shown? → A: Show
  permitted metadata and redact restricted fields with an explicit policy note.
- Q: In UC-09, how is `Both` export mode structured? → A: Export separate
  datasets for events and violations within one export outcome.
- Q: In UC-09, how are empty export results handled? → A: Warn the admin and
  let them choose whether to proceed with a headers-only export or cancel.
- Q: In UC-09, how are large export jobs surfaced to the admin? → A: Show
  queued or in-progress status in the admin UI and provide secure download
  there when ready.
- Q: In UC-09, how long do completed export files remain available? → A: They
  remain available for secure re-download for 24 hours.
- Q: In UC-09, how are restricted export fields represented? → A: Keep the
  restricted columns and fill restricted values with a clear redacted label.

### User Story 1 - Admin Authenticates to the Portal (Priority: P1)

As an Admin, I want to sign in to the secure web portal so that I can reach
admin-only registry and enforcement workflows.

**Why this priority**: Every other admin workflow depends on authenticated and
authorized access.

**Independent Test**: Sign in with a valid admin account and verify dashboard
access; then attempt invalid, disabled, and non-admin sign-ins and verify
access remains blocked.

**Acceptance Scenarios**:

1. **Given** an active admin account and reachable portal, **When** the admin
   submits valid credentials, **Then** the system creates an authenticated
   session, confirms the Admin role, and displays the admin dashboard.
2. **Given** invalid credentials, a disabled account, or a valid non-admin user,
   **When** the user attempts to sign in to admin workflows, **Then** the
   system denies admin access and shows safe error or authorization feedback.
3. **Given** a valid authenticated non-admin user, **When** the user attempts
   to enter an admin-only workflow, **Then** the system shows an
   insufficient-permissions message and redirects the user to a non-admin
   landing page without granting admin access.

---

### User Story 2 - Admin Uploads and Updates the Authorized Plate Registry (Priority: P1)

As an Admin, I want to upload and update the authorized plate registry so that
enforcement matching uses current authorized vehicle data.

**Why this priority**: Registry correctness directly determines whether
authorized vehicles are handled properly during enforcement.

**Independent Test**: Upload valid CSV/XLSX files in replace and merge modes,
review the summary, commit the change, and verify a new registry version and
audit entry are created.

**Acceptance Scenarios**:

1. **Given** a valid upload file with plate rows and optional metadata,
   **When** the admin submits the file and confirms the review summary,
   **Then** the system commits the update, versions the registry, and records
   the change in the audit trail.
2. **Given** merge mode and an existing record with the same normalized plate
   in the selected jurisdiction, **When** the admin commits the upload,
   **Then** the system updates that jurisdiction-scoped record instead of
   creating a duplicate.
3. **Given** replace mode for a selected jurisdiction, **When** the admin
   commits the upload, **Then** the system overwrites only that jurisdiction's
   existing authorized plate records and leaves other jurisdictions unchanged.
4. **Given** an upload request without exactly one selected jurisdiction,
   **When** the admin attempts to submit the file, **Then** the system rejects
   the request before commit and explains that jurisdiction selection is
   required.
5. **Given** a mixed-validity upload with both accepted and rejected rows,
   **When** validation completes, **Then** the system presents a review summary
   and lets the admin either commit the valid rows only or cancel the update.
6. **Given** a row containing invalid metadata such as a malformed expiry
   value, **When** the system validates the upload, **Then** the system rejects
   that entire row, reports the row-level reason, and excludes the row from any
   committed result unless the admin cancels the upload.
7. **Given** duplicate normalized plates inside the uploaded file, **When** the
   system prepares the review summary, **Then** it resolves those duplicates by
   using the last occurrence in the file and reports that resolution.
8. **Given** an unsupported file, invalid schema, or backend commit failure,
   **When** the admin attempts the update, **Then** the system rejects the
   change or rolls it back and leaves the previous active registry unchanged.
9. **Given** a backend or database failure during commit, **When** the commit
   does not complete successfully, **Then** the system leaves the prior
   registry version active and creates no new registry version record.
10. **Given** a network interruption or timeout during upload or commit,
   **When** the operation cannot be confirmed, **Then** the system marks the
   status as unknown, instructs the admin to check version history, and
   requires a full re-upload if no new version exists.
11. **Given** an upload file whose optional metadata headers use documented
    aliases, **When** the file is parsed, **Then** the system maps those
    optional metadata columns correctly while still requiring an exact or
    clearly mapped `plate` column.
12. **Given** an upload file larger than the supported limit, **When** the
    admin attempts submission, **Then** the system rejects the file before
    validation and explains the maximum supported upload size.

---

### User Story 3 - Admin Reviews Registry and Enforcement Records (Priority: P2)

As an Admin, I want to browse registry records and enforcement data so that I
can review system state, inspect details, and investigate operational outcomes.

**Why this priority**: Review and investigation workflows are required after the
core data-entry workflows are functioning.

**Independent Test**: Open registry and enforcement list views, apply filters,
inspect details, and verify correct handling of empty states, pagination, stale
records, and restricted evidence.

**Acceptance Scenarios**:

1. **Given** accessible registry and enforcement data, **When** the admin
   filters, sorts, and opens record details, **Then** the system shows results
   consistent with the query and permitted detail fields.
2. **Given** enforcement data containing both scan events and potential
   violations, **When** the admin uses the Enforcement Data section, **Then**
   the system shows both record types and allows filtering by record type.
3. **Given** a result set larger than one page, **When** the admin navigates
   the list view, **Then** the system provides explicit pagination controls and
   preserves the active filters and sort order across page changes.
4. **Given** a backend query failure while loading a list view, **When** the
   admin is reviewing registry or enforcement data, **Then** the system shows
   an error state with a retry action and preserves the current filters or
   context for recovery.
5. **Given** empty datasets, invalid queries, or backend query failures,
   **When** the admin attempts to view records, **Then** the system shows a
   safe empty or error state without modifying data.

---

### User Story 4 - Uploaded Plate Data Is Validated and Normalized (Priority: P1)

As an Admin, I want uploaded plate values to be validated and normalized so that
registry matching behaves consistently across uploads and enforcement sessions.

**Why this priority**: Upload workflows are unsafe unless the stored plate data
is normalized and validated consistently.

**Independent Test**: Upload files containing mixed casing, spacing, dash
usage, missing values, and invalid formats, then verify accepted rows are stored
in canonical form and invalid rows are reported correctly.

**Acceptance Scenarios**:

1. **Given** a file containing valid plates in inconsistent raw formats,
   **When** the system processes the upload, **Then** it stores the accepted
   plates in canonical normalized form and reports the normalization outcome,
   including before/after values for accepted rows whose stored representation
   changed.
2. **Given** a valid uploaded plate whose raw value contains dashes,
   **When** the system normalizes the row, **Then** the stored form removes
   dashes by default unless the active jurisdiction format rules explicitly
   require dash placement.
3. **Given** invalid or missing plate rows alongside valid rows, **When** the
   system validates the upload, **Then** it sends the upload to review,
   identifies each rejected row with a row reference and rejection reason, and
   lets the admin choose whether to commit only the valid normalized rows or
   cancel the upload.
4. **Given** a recognized plate value entering enforcement matching, **When**
   the system compares it against authorized registry records, **Then** it
   applies the same canonical normalization rules used for stored registry
   plates before comparison.

---

### User Story 5 - Admin Configures Jurisdiction Character Constraints (Priority: P2)

As an Admin, I want to manage jurisdiction-specific character and substitution
constraints so that plate validation reduces avoidable recognition ambiguity.

**Why this priority**: Constraint rules improve data quality and matching
accuracy, but they depend on the core registry workflows already existing.

**Independent Test**: Open a jurisdiction, update allowed characters and
forbidden substitutions, save the rules, and verify invalid or conflicting
constraint definitions are blocked.

**Acceptance Scenarios**:

1. **Given** an existing valid jurisdiction and internally consistent
   constraint edits, **When** the admin saves the changes, **Then** the system
   persists the active constraints, logs the change, and marks it for sync.
2. **Given** invalid character rules or contradictory substitution rules,
   **When** the admin attempts to save, **Then** the system blocks the save and
   keeps the previous constraint set active.
3. **Given** proposed character constraints that conflict with the active
   format or length rules for the same jurisdiction, **When** the admin
   attempts to save, **Then** the system blocks the save, explains the
   conflict, and preserves the previously active constraint set.
4. **Given** valid forbidden substitution edits, **When** the admin defines an
   ambiguity set such as `{O,0}`, **Then** the system stores it as a symmetric
   unordered group rather than as separate directional mappings.
5. **Given** a forbidden substitution group containing a character that is not
   in the jurisdiction's allowed character set, **When** the admin attempts to
   save, **Then** the system blocks the save and identifies the invalid
   character dependency.
6. **Given** a successful constraint save while distribution is unavailable,
   **When** the admin returns to the jurisdiction settings view, **Then** the
   system shows the saved constraints with a pending-sync status instead of
   treating the save as failed.

---

### User Story 6 - Admin Defines Jurisdiction Format and Length Rules (Priority: P2)

As an Admin, I want to define jurisdiction-specific plate format and length
rules so that impossible plate strings are rejected before they affect matching
and enforcement workflows.

**Why this priority**: Format rules are an important guardrail on data quality
but can follow the basic constraint and upload capabilities.

**Independent Test**: Define valid length ranges and patterns, save them, and
verify that invalid syntax or rule conflicts are rejected without changing the
active configuration.

**Acceptance Scenarios**:

1. **Given** a jurisdiction with valid format and length edits, **When** the
   admin saves the rules, **Then** the system persists and versions the active
   rule set and records an audit entry.
2. **Given** valid format edits, **When** the admin defines one or more plate
   patterns, **Then** the system accepts structured token templates such as
   `L` and `D` rather than requiring raw regex authoring.
3. **Given** a plate value being validated against jurisdiction format rules,
   **When** the system evaluates the plate, **Then** it applies the format
   rules to the normalized plate form rather than the raw input string.
4. **Given** valid format edits, **When** the admin defines multiple plate
   patterns for a jurisdiction, **Then** the system allows up to 10 active
   patterns for that jurisdiction.
5. **Given** a successful format-rule save while distribution is unavailable,
   **When** the admin returns to the jurisdiction settings view, **Then** the
   system shows the saved rule set with a pending-sync status instead of
   treating the save as failed.
6. **Given** multiple active patterns for a jurisdiction, **When** a plate is
   validated, **Then** the plate is accepted if it satisfies at least one
   active pattern for that jurisdiction.
7. **Given** invalid length ranges, invalid pattern syntax, or conflicts with
   character constraints, **When** the admin attempts to save, **Then** the
   system blocks the save and preserves the prior active rules.

---

### User Story 7 - Admin Manages User Roles (Priority: P1)

As an Admin, I want to manage Admin and Operator roles so that privileged
workflows remain restricted to authorized users.

**Why this priority**: Role management is part of the security boundary for all
admin functionality.

**Independent Test**: Change a user role, verify persistence and audit logging,
attempt invalid role changes, and confirm the last remaining Admin cannot be
demoted.

**Acceptance Scenarios**:

1. **Given** an authorized acting Admin and a valid role change, **When** the
   Admin confirms the update, **Then** the system persists the new role, logs
   the change, and applies the updated permissions on the target user's next
   login.
2. **Given** an existing user account selected for management, **When** the
   acting Admin reviews the account, **Then** the workflow allows role changes
   for that existing account only and does not create a new user identity.
3. **Given** an Admin viewing their own account in User Management, **When**
   the Admin attempts to change their own role, **Then** the system blocks the
   self-role change and preserves the original role assignment.
4. **Given** an invalid role value or a change that would remove the last
   remaining Admin, **When** the acting Admin attempts to save, **Then** the
   system rejects the change and leaves prior role assignments intact.
5. **Given** a saved role change for a user with an active session, **When**
   the affected user continues using the current session, **Then** the new role
   does not take effect until that user next logs in.
6. **Given** a successful role change, **When** the system commits the update,
   **Then** it records an audit entry for that successful change.
7. **Given** a successful role change that takes effect on next login,
   **When** the system confirms the update, **Then** it informs the acting
   Admin that the affected user's new role will apply on that user's next
   login.

---

### User Story 8 - Admin Reviews Audit Logs and Version History (Priority: P2)

As an Admin, I want to inspect audit logs and registry version history so that I
can verify who changed what and review the history of registry-related actions.

**Why this priority**: Audit review is essential for compliance and
troubleshooting after the main operational workflows are in place.

**Independent Test**: Open audit and version history pages, apply filters,
inspect details, and verify empty states, stale entries, backend failures, and
redacted fields are handled correctly.

**Acceptance Scenarios**:

1. **Given** existing audit entries and registry versions, **When** the admin
   filters and opens details, **Then** the system shows the selected records,
   permitted detail fields, and before/after or summary data where available.
2. **Given** empty results, invalid filters, stale records, or backend query
   failures, **When** the admin attempts review, **Then** the system shows a
   safe empty or error state without exposing restricted information.
3. **Given** an admin opens an audit entry or registry version detail view,
   **When** the system loads that detail view, **Then** it records an audit
   entry for the detail-view access without requiring per-load list-view audit
   entries.
4. **Given** an audit entry or registry version lacks explicit before/after
   field values, **When** the admin opens the detail view, **Then** the system
   shows a structured change summary instead of requiring a full before/after
   diff.
5. **Given** an admin opens a registry version detail view, **When** the
   version data is displayed, **Then** the system shows a summarized diff and
   key metadata rather than dumping the full raw registry snapshot.
6. **Given** invalid audit or version-history filter input, **When** the admin
   applies the filters, **Then** the system keeps the last valid results
   visible and shows a validation message near the filter controls.
7. **Given** an audit entry or registry version detail contains restricted
   fields, **When** the admin opens the detail view, **Then** the system shows
   permitted metadata, redacts the restricted values, and states that policy
   redaction was applied.

---

### User Story 9 - Admin Exports Events and Violations (Priority: P3)

As an Admin, I want to export enforcement events and violations so that I can
share operational reports with downstream reviewers and external authorities.

**Why this priority**: Export is valuable, but it depends on the underlying
data-view and security workflows already functioning.

**Independent Test**: Apply filters, export events or violations to CSV/XLSX,
verify secure download and file contents, and test empty, large, failed, and
redacted export cases.

**Acceptance Scenarios**:

1. **Given** an authorized admin and a valid filtered dataset, **When** the
   admin requests an export, **Then** the system generates a CSV or XLSX file
   containing the matching permitted records and records the export action.
2. **Given** invalid filters, an empty result set, oversized exports, or export
   or download failures, **When** the admin requests the export, **Then** the
   system blocks or queues the export appropriately and provides safe recovery
   feedback.
3. **Given** the admin selects export type `Both`, **When** the export is
   generated, **Then** the system provides separate event and violation
   datasets within the same export outcome rather than flattening them into one
   mixed table.
4. **Given** the selected filters return no matching records, **When** the
   admin requests export, **Then** the system warns that the result is empty
   and lets the admin either cancel or proceed with a headers-only export.
5. **Given** the export exceeds the synchronous processing threshold, **When**
   the admin confirms the export, **Then** the system shows queued or
   in-progress status in the admin UI and later provides secure download access
   there when the export is ready.
6. **Given** a completed export file, **When** the admin returns within 24
   hours, **Then** the system allows secure re-download of that export file.
7. **Given** the exported dataset contains restricted fields, **When** the
   export file is generated, **Then** the system keeps those columns in the
   file and fills restricted values with a clear redacted label.

### Edge Cases

- What happens when a session expires during any admin workflow after the page
  loads but before the admin confirms the action?
- How does the system handle stale references when a record, jurisdiction, or
  audit entry no longer exists at selection time?
- What happens when backend writes fail after validation has succeeded but before
  a registry, rule, or role update becomes active?
- How does the system preserve security when a user is authenticated but lacks
  the role needed for an admin-only workflow?
- What happens when rule changes conflict across jurisdiction constraints,
  format patterns, and upload validation rules?
- How does the system handle empty result sets for list views, audit history,
  version history, and exports without implying data loss?
- What happens when large exports exceed synchronous processing limits?
- How does the system present restricted evidence or sensitive fields in detail
  views and exports without leaking prohibited data?

## Requirements *(mandatory)*

### Functional Requirements

**Authentication and Access**

- **FR-001**: The system MUST present a login screen when an unauthenticated
  user navigates to the secure admin portal.
- **FR-002**: The system MUST authenticate users with username or email plus
  password before granting admin access.
- **FR-003**: The system MUST create an authenticated session only after
  successful authentication and MUST deny admin access to users who lack the
  Admin role.
- **FR-003a**: When an authenticated non-admin user attempts to access an
  admin-only workflow, the system MUST show an insufficient-permissions message
  and redirect the user to a non-admin landing page without ending the session.
- **FR-004**: The system MUST reject invalid credentials and disabled accounts
  with safe error feedback that does not disclose which credential
  value was incorrect.
- **FR-004a**: The system MAY offer MFA as an optional additional verification
  step for Admin accounts, but MFA MUST NOT be required for successful Admin
  login.
- **FR-004b**: The system MUST NOT automatically lock an account solely because
  of repeated invalid-credential attempts, and users MUST be allowed to retry
  login indefinitely unless the account is disabled through another mechanism.
- **FR-005**: The system MUST provide a password-reset entry point from the
  login experience and MUST return the user to the login flow after reset
  completion.
- **FR-006**: The system MUST redirect successfully authenticated Admin users to
  an admin landing page that exposes admin-only navigation.
- **FR-006a**: The system MUST record an audit entry for each successful Admin
  login and each denied attempt to access an admin-only workflow.
- **FR-006b**: The system MUST record an audit entry for invalid-credential
  login failures only when those failures reach a suspicious threshold or other
  defined security-alert condition.
- **FR-006c**: The system MUST treat 5 or more invalid-credential failures for
  the same user account or source within 15 minutes as a suspicious threshold
  that triggers audit recording and operational alerting.

**Registry Upload and Update**

- **FR-007**: The system MUST allow Admin users to upload authorized-plate
  registry files in CSV and XLSX formats.
- **FR-008**: The system MUST require a plate column and MUST accept supported
  optional metadata fields including permit type, expiry, lot or zone, and
  notes when they are present in the upload.
- **FR-008a**: The system MUST require the admin to select exactly one target
  jurisdiction before a registry upload or update can be submitted.
- **FR-008b**: The system MUST require an exact or clearly mapped `plate`
  column and MUST allow documented aliases for optional metadata headers such
  as permit type, expiry, lot or zone, and notes.
- **FR-008d**: The system MUST accept only these upload header aliases in this
  batch: `plate` = `plate` or `license_plate`; `permit_type` = `permit_type`,
  `permit`, or `permitType`; `expiry_date` = `expiry`, `expiry_date`, or
  `expires_on`; `zone` = `zone`, `lot`, or `parking_zone`; `notes` = `notes`,
  `comment`, or `remarks`.
- **FR-008c**: The system MUST reject registry upload files containing more
  than 10,000 rows and MUST report that row-limit violation before commit.
- **FR-009**: The system MUST support `Replace` mode for full registry
  overwrite within the selected jurisdiction and `Merge` mode for
  upsert-by-plate updates.
- **FR-009a**: In `Merge` mode, the system MUST match uploaded records to
  existing records by normalized plate within the selected jurisdiction.
- **FR-009b**: In `Replace` mode, the system MUST delete and replace only the
  active authorized plate records for the selected jurisdiction.
- **FR-010**: Before committing a registry update, the system MUST present a
  review summary showing processed rows, accepted rows, rejected rows, and
  duplicate or conflict handling outcomes.
- **FR-010a**: When validation finds both accepted and rejected rows, the
  system MUST route the upload to a review step where the admin chooses either
  `commit accepted rows only` or `cancel`.
- **FR-010b**: When the uploaded file contains duplicate normalized plates
  within the selected jurisdiction scope, the system MUST resolve those
  duplicates by using the last occurrence in the uploaded file and MUST show
  that resolution in the review summary.
- **FR-011**: The system MUST create a new registry version and an audit entry
  for each successful committed registry update.
- **FR-011a**: When a registry commit fails, the system MUST NOT create a new
  registry version record.
- **FR-012**: The system MUST reject unsupported file types, unreadable files,
  and uploads with unmappable required schema without changing the active
  registry.
- **FR-013**: The system MUST keep the previously active registry unchanged when
  the admin cancels the review step or when commit fails.
- **FR-013a**: When upload or commit status becomes unknown because of network
  interruption or timeout, the system MUST instruct the admin to verify whether
  a new registry version exists before attempting another upload.
- **FR-013b**: If no new registry version exists after an unknown-status upload
  or commit attempt, the system MUST require the admin to re-upload the file
  rather than retrying a hidden staged commit.

**Validation and Normalization**

- **FR-014**: The system MUST validate that each uploaded row contains a plate
  value before the row is eligible for commit.
- **FR-015**: The system MUST normalize accepted plate values into a canonical
  stored form by uppercasing letters, trimming surrounding whitespace, removing
  extra internal spaces, and applying the configured dash policy.
- **FR-015a**: The system MUST remove dashes from normalized stored plate
  values by default and MUST preserve or enforce dash placement only when the
  active jurisdiction format rules explicitly require dashes.
- **FR-016**: The system MUST evaluate normalized plate values against the
  active jurisdiction-specific format, length, and character constraints before
  commit.
- **FR-017**: The system MUST reject invalid rows from a mixed-validity upload
  and MUST commit valid rows only when the admin explicitly confirms that
  action in the review step.
- **FR-017a**: The system MUST NOT enforce a separate strict whole-upload
  rejection mode for mixed-validity uploads; mixed-validity uploads MUST always
  proceed to review with `commit accepted rows only` or `cancel` options.
- **FR-018**: The system MUST reject rows with invalid metadata values and MUST
  report row-level validation reasons in the review or completion summary.
- **FR-018a**: The validation summary MUST identify each rejected row by a
  stable row reference and MUST include the rejection reason for that row.
- **FR-018b**: Enforcement matching MUST apply the same canonical plate
  normalization rules used for stored authorized registry plates before
  comparing recognized plate values to registry entries.
- **FR-018c**: For each accepted row whose stored plate value changes during
  normalization, the review summary MUST show the row reference and the
  before/after normalized value.
- **FR-019**: The system MUST prevent partial commit on backend or database
  failure by rolling back failed registry writes.

**Registry and Enforcement Data Viewing**

- **FR-020**: The system MUST provide list views for registry records and
  enforcement-related records to authorized Admin users.
- **FR-020a**: The Enforcement Data section MUST include both scan events and
  potential violations, and MUST allow the admin to filter by record type.
- **FR-021**: The system MUST support search, filtering, and sorting on those
  list views using criteria relevant to the selected dataset.
- **FR-022**: The system MUST provide detail views for selected registry and
  enforcement records.
- **FR-022a**: The system MUST record an audit entry when an admin opens a
  registry-record or enforcement-record detail view.
- **FR-023**: The system MUST preserve the last valid results when filter input
  is invalid and MUST present empty-state messaging when no matching records
  exist.
- **FR-023a**: When a registry or enforcement list query fails because of a
  backend timeout or service error, the system MUST show an error state with a
  retry action and MUST preserve the current filters or navigation context.
- **FR-024**: The system MUST provide explicit pagination controls when a
  registry or enforcement result set exceeds a single page.
- **FR-024a**: The system MUST preserve the active filters and sort order when
  the admin moves between result pages.
- **FR-025**: The system MUST return the user to a safe list view when a
  selected record is no longer available.
- **FR-026**: The system MUST redact restricted evidence or sensitive fields in
  record detail views according to policy.
- **FR-026a**: When evidence is restricted by policy, the system MUST show
  permitted evidence metadata while redacting images and exact location fields.

**Jurisdiction Character Constraints**

- **FR-027**: The system MUST allow Admin users to view and edit the allowed
  character set for a selected jurisdiction.
- **FR-028**: The system MUST allow Admin users to define forbidden
  substitutions for ambiguous characters within a jurisdiction.
- **FR-029**: The system MUST reject invalid character sets, contradictory
  substitution rules, and references to unsupported characters.
- **FR-030**: The system MUST block saving jurisdiction constraints that
  conflict with the active plate format rules for that jurisdiction.
- **FR-031**: The system MUST preserve the previously active constraint set when
  the admin cancels or a backend save fails.
- **FR-032**: The system MUST version successful constraint changes, log the
  change, and mark the updated configuration for sync or pending sync status.

**Jurisdiction Format and Length Rules**

- **FR-033**: The system MUST allow Admin users to define a minimum and maximum
  plate length for a jurisdiction.
- **FR-034**: The system MUST allow Admin users to create one or more valid
  plate format patterns for a jurisdiction.
- **FR-034a**: The system MUST accept jurisdiction plate format patterns as
  structured token templates such as `L` and `D` rather than requiring Admin
  users to author raw regular expressions.
- **FR-034b**: The system MUST evaluate jurisdiction format rules against the
  normalized plate form rather than the raw input string.
- **FR-034c**: The system MUST allow up to 10 active plate format patterns per
  jurisdiction.
- **FR-034d**: The system MUST accept a normalized plate as format-valid when
  it satisfies at least one active format pattern for the jurisdiction.
- **FR-034e**: The system MUST support only this token vocabulary for format
  patterns in this batch: `L` = uppercase letter `A-Z`, `D` = digit `0-9`, and
  literal hyphen `-` when the active jurisdiction requires dash placement.
  Other tokens or wildcard syntax MUST be rejected.
- **FR-035**: The system MUST reject invalid length ranges and invalid pattern
  syntax before save.
- **FR-036**: The system MUST block saving format rules when pattern length
  conflicts with the configured length range or when patterns conflict with the
  active allowed-character constraints.
- **FR-037**: The system MUST preserve the previously active format rules when
  the admin cancels or a backend save fails.
- **FR-038**: The system MUST version successful format-rule changes, log the
  change, and mark the updated rule set for sync or pending sync status.

**User and Role Management**

- **FR-039**: The system MUST allow Admin users to view the current role of each
  manageable user account.
- **FR-040**: The system MUST allow Admin users to change a user's role between
  `Admin` and `Operator`.
- **FR-041**: The system MUST reject unsupported role values and MUST block any
  role change that would leave the system without at least one Admin user.
- **FR-041a**: The system MUST block an Admin user from changing their own role
  through the User Management workflow.
- **FR-042**: The system MUST preserve the original role assignment when the
  admin cancels or when role persistence fails.
- **FR-043**: The system MUST record an audit entry for each successful role
  change and MUST apply the changed permissions no later than the affected
  user's next login.
- **FR-043a**: The system MUST NOT require audit entries for blocked or failed
  role-change attempts as part of this workflow's acceptance scope.
- **FR-043b**: After a successful role change, the system MUST inform the
  acting Admin that the updated role will apply on the affected user's next
  login.

**Audit Logs and Version History**

- **FR-044**: The system MUST provide Admin users with list views for audit
  logs and registry version history.
- **FR-045**: The system MUST support filtering audit and version history by
  relevant criteria such as date, acting user, or action type.
- **FR-045a**: The system MUST record an audit entry when an Admin opens an
  audit-entry detail view or registry-version detail view, and routine list-view
  loads need not be individually audited.
- **FR-046**: The system MUST show detailed audit or version information for a
  selected entry, including change summary and before or after context when
  available.
- **FR-046a**: When audit or version details contain restricted fields, the
  system MUST show permitted metadata, redact the restricted values, and
  explicitly indicate that redaction was applied by policy.
- **FR-047**: The system MUST present empty states, not-found states, and retry
  behavior for unavailable audit or version data without exposing internal
  errors or restricted fields.

**Exporting Events and Violations**

- **FR-048**: The system MUST allow authorized Admin users to export events,
  violations, or both in CSV or XLSX format using the currently selected filter
  scope.
- **FR-048a**: When the Admin selects export type `Both`, the system MUST
  produce separate event and violation datasets within the same export outcome.
- **FR-049**: The system MUST generate export files containing only the records
  and fields permitted by the current filters and access policy.
- **FR-050**: When the current filters return no matching records, the system
  MUST warn the Admin and allow the Admin to either cancel the export or
  proceed with a headers-only export file.
- **FR-051**: The system MUST queue large exports for background processing when
  they exceed the synchronous export threshold, MUST show queued or in-progress
  status in the admin UI, and MUST notify the Admin there when the export
  becomes available.
- **FR-051a**: The system MUST treat an export as exceeding the synchronous
  threshold when the filtered result contains more than 5,000 rows or when
  generation would exceed 5 seconds of synchronous processing time.
- **FR-052**: The system MUST provide a secure download path for completed
  exports, MUST allow retry when export generation or download fails, and MUST
  keep completed export files available for secure re-download for 24 hours.
- **FR-053**: The system MUST keep restricted export columns present when they
  are part of the approved export schema, MUST fill restricted values with a
  clear redacted label according to policy, and MUST record an audit entry for
  successful export generation.

### Non-Functional Requirements *(mandatory)*

- **NFR-001**: For at least 95% of healthy-service login attempts, the system
  MUST produce a final success or failure outcome within 5 seconds of form
  submission.
- **NFR-002**: The system MUST maintain access-control correctness such that no
  unauthorized admin-only session, page, export, or configuration change is
  granted during acceptance testing.
- **NFR-003**: The system MUST preserve transactional integrity for registry,
  rule, and role updates so that failed commits do not leave partial active
  state behind.
- **NFR-004**: The system MUST produce audit records for every successful
  registry update, rule change, role change, and export operation.
- **NFR-005**: The system MUST present clear empty, validation, and failure
  states for upload, viewing, audit, and export workflows without exposing
  internal stack traces or restricted data.
- **NFR-006**: The system MUST retain filter context or return users to a safe
  recoverable state after stale-record, timeout, or retry scenarios.
- **NFR-007**: For at least 95% of healthy-service list queries, registry,
  enforcement, audit, and version-history views MUST return a rendered result or
  safe empty state within 5 seconds.
- **NFR-008**: Large export jobs MUST transition to background processing
  instead of failing synchronously once the configured synchronous threshold is
  exceeded.
- **NFR-009**: The system MUST validate and present a review-ready outcome for
  supported registry uploads of up to 10,000 rows within 30 seconds, without
  requiring the admin to split the file first.

### Key Entities *(include if feature involves data)*

- **Admin Account**: A user identity with privileges to access and change
  registry, configuration, audit, and export workflows.
- **Operator Account**: A user identity allowed to use non-admin workflows but
  blocked from admin-only capabilities.
- **Authenticated Session**: The signed-in state that grants access after
  authentication and authorization checks succeed.
- **Authorized Plate Record**: A stored registry entry containing a normalized
  plate value, a jurisdiction scope, and optional authorization metadata.
- **Registry Version**: A versioned snapshot or committed update of the
  authorized plate registry.
- **Jurisdiction Constraint Set**: The allowed-character and forbidden-
  substitution configuration that applies to a jurisdiction.
- **Jurisdiction Format Rule Set**: The length and pattern rules that define
  valid plate structures for a jurisdiction.
- **Enforcement Record**: A scan event, potential violation, or related
  enforcement datum displayed or exported by the portal.
- **Audit Log Entry**: An immutable record of a privileged action or sensitive
  data access event.
- **Export Job**: A requested dataset export that is generated immediately or
  processed asynchronously before secure download.

## Assumptions

- The admin portal, authentication service, and enforcement data backend already
  exist and are within scope for enhancement rather than greenfield creation.
- Registry uploads support both CSV and XLSX input and require a `plate` column.
- Merge matching is scoped to the selected jurisdiction rather than globally
  across all authorized plate records.
- Replace mode overwrites only the selected jurisdiction's authorized plate
  records.
- Every registry upload requires exactly one selected jurisdiction.
- Mixed-validity uploads are reviewed before commit, and the admin chooses
  whether to commit accepted rows only or cancel.
- Strict whole-upload rejection is not used for mixed-validity uploads; review
  and explicit admin confirmation govern partial acceptance decisions.
- Rejected-row reporting identifies each failed upload row by a stable row
  reference and reason rather than by aggregate counts alone.
- Enforcement matching uses the same canonical normalization rules as registry
  storage before plate comparisons are evaluated.
- Accepted rows whose stored values change during normalization are shown in
  the review summary with row references and before/after normalized values.
- Conflicts between jurisdiction character constraints and active format rules
  are blocking errors rather than warnings.
- Jurisdiction constraint management edits existing jurisdictions only; creating
  new jurisdictions is outside this workflow's scope.
- Forbidden substitutions are modeled as symmetric unordered groups or pairs
  rather than directional mappings.
- Every character referenced in a forbidden substitution group must already
  belong to that jurisdiction's allowed character set.
- Successfully saved constraint changes remain active even when distribution is
  delayed, and the admin sees a pending-sync status for that jurisdiction.
- Jurisdiction format rules are authored as structured token templates rather
  than raw regex expressions, using only the token vocabulary defined in
  `FR-034e`.
- Jurisdiction format-rule evaluation is performed against normalized plate
  values rather than raw input strings.
- Each jurisdiction may have up to 10 active format patterns.
- A normalized plate satisfies jurisdiction format validation when it matches
  at least one active format pattern for that jurisdiction.
- Successfully saved format-rule changes remain active even when distribution is
  delayed, and the admin sees a pending-sync status for that jurisdiction.
- Role changes take effect on the affected user's next login rather than in the
  middle of an active session.
- User Management changes roles for existing user accounts only; user creation
  is outside this workflow's scope.
- Admin users cannot change their own role through the User Management
  workflow.
- Role-management auditing covers successful role changes only.
- After a successful role change, the acting Admin is told that the updated
  role applies on the affected user's next login.
- Audit-log and registry-version viewing is audited at detail-view open time,
  not for every list-view load.
- Audit and version details show before/after values when available and
  otherwise fall back to structured change summaries.
- Registry version details present summarized diffs and key metadata rather
  than full raw snapshot dumps.
- Invalid audit and version-history filters preserve the last valid results
  while showing validation feedback.
- Restricted audit and version details show permitted metadata while redacting
  restricted values with an explicit policy note.
- Duplicate normalized plates inside the uploaded file are resolved by using
  the last occurrence in file order.
- Failed registry commits do not create new registry version records.
- Upload or commit interruptions leave status unknown until the admin verifies
  version history, and recovery requires a full re-upload if no new version
  exists.
- The Enforcement Data section includes both scan events and potential
  violations, with filtering by record type.
- Record-detail views are auditable events, but routine list-view loads are not
  individually audited.
- Plate normalization removes dashes by default unless the active jurisdiction
  format rules explicitly require dash placement.
- Restricted evidence views expose metadata only; images and exact location are
  redacted when policy forbids disclosure.
- Registry and enforcement list views use explicit pagination rather than
  infinite scroll for large result sets.
- Backend list-query failures expose a retry action and preserve the admin's
  current filters or navigation context.
- Optional metadata headers may use only the documented aliases defined in
  `FR-008d`, and the `plate` column must still be exact or clearly mapped.
- Registry uploads are capped at 10,000 rows per file.
- Invalid metadata rows are rejected rather than committed with partially
  dropped fields.
- MFA is optional for Admin login and is not required for access to the portal.
- Authenticated non-admin users are redirected to a non-admin landing page,
  rather than logged out, when they attempt admin-only access.
- Successful Admin logins and denied admin-only access attempts are always
  auditable security events.
- Invalid-credential failures become auditable events only when they indicate a
  suspicious pattern or other security-alert condition, defined as 5 or more
  failures for the same user account or source within 15 minutes.
- The system does not automatically lock accounts because of repeated failed
  login attempts.
- Conflicts between jurisdiction character rules and plate format rules are
  blocking errors rather than warnings.
- Role changes become effective for the affected user on their next login.
- Empty export results warn the Admin and allow either cancellation or
  generation of a headers-only export.
- Large exports use background processing once they exceed the synchronous
  export threshold and surface queued or ready status in the admin UI.
- The synchronous export threshold is exceeded when the filtered result
  contains more than 5,000 rows or when generation would exceed 5 seconds of
  synchronous processing time.
- Restricted evidence, location, or sensitive fields are redacted rather than
  exposed in detail views or exports when policy forbids disclosure.
- Export files remain available for secure re-download for 24 hours after
  generation.
- Export type `Both` produces separate event and violation datasets within one
  export outcome.
- Restricted export columns remain present, and restricted values are replaced
  with a clear redacted label.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of valid Admin login attempts complete with dashboard access
  in 5 seconds or less when dependencies are healthy.
- **SC-002**: 100% of invalid-credential, disabled-account, and non-admin
  access attempts are denied admin-only access during acceptance testing.
- **SC-003**: 100% of successful registry updates produce a committed registry
  version and a corresponding audit record.
- **SC-003a**: 100% of failed registry commits leave the prior registry version
  active and create no new registry version record.
- **SC-004**: 100% of upload test cases with invalid rows provide row-level
  rejection reasons in the user-visible summary or error report.
- **SC-004a**: 100% of uploads larger than 10,000 rows are rejected with a
  clear row-limit message before any commit step begins.
- **SC-004b**: 95% of supported registry uploads of up to 10,000 rows reach a
  review summary within 30 seconds under normal service conditions.
- **SC-005**: 100% of tested invalid or conflicting jurisdiction rule edits are
  blocked without changing the active configuration.
- **SC-006**: 100% of tested attempts to remove the last remaining Admin are
  rejected.
- **SC-007**: 100% of audit, version-history, and export views respect access
  policy by withholding restricted data in acceptance testing.
- **SC-008**: 100% of successful export requests generate a downloadable file or
  a queued background job outcome consistent with dataset size.
