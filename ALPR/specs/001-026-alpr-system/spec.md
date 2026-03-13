# Feature Specification: ALPR System Workflows (UC-01 to UC-26)

**Note**: This consolidated artifact preserves the authored specification content from the three workflow ranges while presenting it as a single system-level specification. User-story labels are globally renumbered across the merged workflow set, while canonical UC and AT identifiers remain unchanged.

## Part I - Admin Portal Workflows (UC-01 to UC-09)


**Feature Branch**: `001-026-alpr-system`  
**Created**: 2026-03-11  
**Status**: Draft  
**Input**: User description: "specify use cases 1-9 from UC-01.md to UC-09.md
which turns them it into a more detailed specification, including functional
requirements. Do it within this branch, do not create a new branch."

### User Scenarios & Testing *(mandatory)*

**Canonical Artifact Rule**: Repository-level use case documents live in
`/Automated-License-Plate-Recognition/UC_Scenarios/UC-XX.md`. Matching acceptance test documents live in
`/Automated-License-Plate-Recognition/AT/AT-XX.md` and reuse the same zero-padded `XX` identifier. When this spec
extends an existing workflow, use those files as source context.

**Consulted Source Context**: `Automated-License-Plate-Recognition/UC_Scenarios/UC-01.md` through
`Automated-License-Plate-Recognition/UC_Scenarios/UC-09.md`, and `Automated-License-Plate-Recognition/AT/AT-01.md` through `Automated-License-Plate-Recognition/AT/AT-09.md`

### Clarifications

#### Session 2026-03-11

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

#### User Story 1 - Admin Authenticates to the Portal (Priority: P1)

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

#### User Story 2 - Admin Uploads and Updates the Authorized Plate Registry (Priority: P1)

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

#### User Story 3 - Admin Reviews Registry and Enforcement Records (Priority: P2)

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

#### User Story 4 - Uploaded Plate Data Is Validated and Normalized (Priority: P1)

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

#### User Story 5 - Admin Configures Jurisdiction Character Constraints (Priority: P2)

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

#### User Story 6 - Admin Defines Jurisdiction Format and Length Rules (Priority: P2)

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

#### User Story 7 - Admin Manages User Roles (Priority: P1)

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

#### User Story 8 - Admin Reviews Audit Logs and Version History (Priority: P2)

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

#### User Story 9 - Admin Exports Events and Violations (Priority: P3)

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

#### Edge Cases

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

### Requirements *(mandatory)*

#### Functional Requirements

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

#### Non-Functional Requirements *(mandatory)*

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

#### Key Entities *(include if feature involves data)*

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

### Assumptions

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

### Success Criteria *(mandatory)*

#### Measurable Outcomes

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

## Part II - Operator Workflows (UC-10 to UC-17)


**Feature Branch**: `001-026-alpr-system`  
**Created**: 2026-03-11  
**Status**: Draft  
**Input**: User description: "Merge US-10 through US-17 into one combined specification."

### Clarifications

#### Session 2026-03-11

- Q: How should story scope be defined for US-10 through US-17? → A: Add one-line scope statements for each story (`US-10` … `US-17`).
- Q: For US-10, what mobile platform target should the operator app support? → A: Android only.
- Q: Should US-10 remain Android-only or be expanded to both Android and iOS in this batch? → A: Keep US-10 Android-only (iOS out of scope).
- Q: For US-11 single-tap scan start, when should scanning begin? → A: Start after prereqs and data.
- Q: For US-12 continuous operation, what run mode should scanning use? → A: Dedicated foreground hands-free mode.
- Q: For US-12, how should poor capture quality be handled during continuous scan? → A: Auto-pause and prompt reposition/resume.
- Q: For US-15 ambiguous characters, should confidence or jurisdiction rules take precedence? → A: Apply jurisdiction rules first, then confidence.
- Q: For US-16 offline capability, where should recognition and matching execute? → A: Both execute on-device with local snapshot data and deferred sync.

### User Scenarios & Testing *(mandatory)*

**Canonical Artifact Rule**: Repository-level use case documents live in
`/Automated-License-Plate-Recognition/UC_Scenarios/UC-XX.md`. Matching acceptance test documents live in
`/Automated-License-Plate-Recognition/AT/AT-XX.md` and reuse the same zero-padded `XX` identifier.

**Consulted Source Context**:
- `Automated-License-Plate-Recognition/UC_Scenarios/UC-10.md` through `Automated-License-Plate-Recognition/UC_Scenarios/UC-17.md`
- `Automated-License-Plate-Recognition/AT/AT-10.md` through `Automated-License-Plate-Recognition/AT/AT-17.md`
- `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md` (structure/style reference)

#### User Story 10 - US-10 Android App Access (Priority: P1)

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

#### User Story 11 - US-11 to US-13 Session Start and Continuous Automatic Recognition (Priority: P1)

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

#### User Story 12 - US-14 and US-15 Recognition Quality and Ambiguity Handling (Priority: P1)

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

#### User Story 13 - US-16 and US-17 Offline Operation and Cloud Synchronization (Priority: P1)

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

### Scope

- In scope for this batch: `US-10`, `US-11`, `US-12`, `US-13`, `US-14`,
  `US-15`, `US-16`, `US-17`.
- Out of scope for this batch: stories beyond `US-17`.
- Out of scope for `US-10` in this batch: iOS mobile client support.

#### Story Scope Summary

- **US-10**: Android install/launch compatibility, required permissions, and authenticated home-screen access.
- **US-11**: Single-tap scan session start with camera/pipeline initialization and startup-failure handling.
- **US-12**: Continuous hands-free foreground scanning while walking, including lag/thermal/background behavior.
- **US-13**: Automatic live-feed plate detection and recognition without manual aiming/capture.
- **US-14**: Motion-stable recognition via multi-frame tracking/stabilization and safe discard when unstable.
- **US-15**: Ambiguous-character resolution using confidence plus jurisdiction constraints, with unresolved-read handling.
- **US-16**: On-device recognition/matching for offline enforcement with local queueing and deferred upload.
- **US-17**: Cloud synchronization of authorized registry and jurisdiction constraints with consistent local-data activation.

#### Edge Cases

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

### Story-Specific Sections

#### US-10

Operator installs and runs the ALPR app on supported Android, grants required
permissions, authenticates, and reaches home screen. Failure modes include
security-policy install block, OS/hardware incompatibility, denied permissions,
and authentication errors.

#### US-11

Operator starts scanning with one tap. System activates camera, initializes
pipeline, and enters active scanning UI. Missing permission, camera failure, or
engine initialization failure blocks session start with clear feedback.

#### US-12

During foreground walking sessions, the app continuously captures and processes
frames without manual capture. System adapts to temporary lag and thermal load,
continues when no plate is present, and stops scanning when app is backgrounded
until resumed per session policy.

#### US-13

System automatically detects and recognizes plates from live feed without manual
aiming/capture. It continues scanning through not-detected, recognition-failed,
tracking-lost, and multi-plate conditions.

#### US-14

System maintains stable recognition while walking by tracking plate regions and
stabilizing output across multiple frames. Unstable or incomplete reads are not
committed as final outputs.

#### US-15

When OCR produces ambiguous characters, system applies jurisdiction constraints
and confidence to resolve candidates. If rules are missing, it falls back to
confidence-only; if unresolved, it marks uncertain/unresolved and continues.

#### US-16

Detection, recognition, normalization, and matching run on-device using local
registry/constraints so enforcement can continue offline. Events/evidence are
stored locally and uploaded when connectivity permits.

#### US-17

App synchronizes authorized plate registry and jurisdiction constraints from the
cloud. Sync updates local datasets only when complete and valid; failed or
partial sync leaves prior consistent local data active.

### Requirements *(mandatory)*

#### Functional Requirements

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

#### Requirement Clarifications By Use Case

##### UC-10 Clarifications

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

##### UC-11 Clarifications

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

##### UC-12 Clarifications

- **FR-037**: For US-12, "normal walking operation" MUST be interpreted as
  operator pace in the range of 1.0 to 1.5 m/s.
- **FR-038**: For US-12 no-plate frames, the app MUST continue scanning and
  MUST NOT prompt for manual capture.
- **FR-039**: For US-12 poor capture quality, the app MUST auto-pause and show
  reposition/resume guidance, then resume hands-free scanning when criteria are
  restored.
- **FR-040**: For US-12 foreground/background transitions, scanning MUST stop in
  background and return to a deterministic resume-ready state on foreground.

##### UC-13 Clarifications

- **FR-041**: For US-13, a "recognized plate string" MUST satisfy active
  jurisdiction format constraints and OCR confidence acceptance thresholds.
- **FR-042**: US-13 multi-plate prioritization MUST be deterministic: prioritize
  highest tracking stability, then nearest apparent plate region.
- **FR-043**: US-13 recognition retry window MUST be bounded (up to 15 frames or
  1.0 second while plate remains in view), after which unresolved reads are
  marked unrecognized and scanning continues.

##### UC-14 Clarifications

- **FR-044**: US-14 stabilization MUST use a bounded multi-frame window
  (10 to 15 frames) and consensus threshold (>=70% candidate agreement) before
  committing a final output.
- **FR-045**: US-14 MUST suppress unstable interim candidates from being treated
  as final results in operator-visible decision outputs.

##### UC-15 Clarifications

- **FR-046**: US-15 ambiguity handling MUST evaluate jurisdiction constraints
  first, then confidence ordering among candidates that satisfy constraints.
- **FR-047**: US-15 confidence-only fallback MUST explicitly label outputs as
  reduced-trust when jurisdiction constraints are unavailable.
- **FR-048**: US-15 deterministic tie-break order MUST be: jurisdiction template
  fit, then position-specific character class preference, then lexical fallback.

##### UC-16 Clarifications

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

##### UC-17 Clarifications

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

#### Non-Functional Requirements *(mandatory)*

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

#### Key Entities *(include if feature involves data)*

- **Authorized Plate Registry Snapshot**: Local synchronized dataset used for
  on-device matching decisions.
- **Jurisdiction Constraints Snapshot**: Local synchronized rules used for
  normalization and ambiguity resolution.
- **Recognition Candidate**: OCR output candidate with confidence metadata.
- **Stabilized Plate Read**: Multi-frame derived plate output eligible for
  downstream matching.
- **Queued Enforcement Event**: Locally stored event/evidence awaiting upload.

### Assumptions

- `UC-10` through `UC-17` and `AT-10` through `AT-17` are the source of truth
  for US-10 through US-17 behavior.
- This spec restates those artifacts and adds explicit measurable criteria needed
  for requirement clarity, traceability, and acceptance readiness.

### Dependency Constraints

- Cloud authentication is required for initial operator login and successful
  sync operations; offline enforcement depends on previously available local
  snapshots.
- Local registry snapshot and jurisdiction constraints snapshot are the only
  authoritative inputs for offline US-16 matching decisions.
- Sync success requires both cloud datasets; partial retrieval MUST NOT alter
  active local decision data.

### Runtime Dependencies By Use Case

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

### Traceability Matrix

#### UC-10 Traceability

- Main flow and extensions (`UC-10`): `FR-001` to `FR-004`, `FR-029` to
  `FR-032`, `FR-063`, `SC-001`.

#### UC-11 Traceability

- Main flow and extensions (`UC-11`): `FR-005` to `FR-007`, `FR-033` to
  `FR-036`, `FR-057`, `FR-058`, `NFR-001`, `NFR-006`, `SC-002`, `SC-006`.

#### UC-12 Traceability

- Main flow and extensions (`UC-12`): `FR-008` to `FR-011`, `FR-037` to
  `FR-040`, `NFR-002`, `NFR-007`, `SC-003`.

#### UC-13 Traceability

- Main flow and extensions (`UC-13`): `FR-012` to `FR-014`, `FR-041` to
  `FR-043`, `NFR-002`, `NFR-007`, `SC-003`.

#### UC-14 Traceability

- Main flow and extensions (`UC-14`): `FR-015`, `FR-016`, `FR-044`, `FR-045`,
  `NFR-002`, `NFR-007`, `SC-004`.

#### UC-15 Traceability

- Main flow and extensions (`UC-15`): `FR-017` to `FR-020`, `FR-046` to
  `FR-048`, `NFR-003`, `NFR-008`, `SC-004`.

#### UC-16 Traceability

- Main flow and extensions (`UC-16`): `FR-021` to `FR-024`, `FR-049` to
  `FR-052`, `FR-059`, `FR-060`, `NFR-004`, `NFR-009`, `NFR-010`, `NFR-012`,
  `SC-005`, `SC-011`, `SC-012`.

#### UC-17 Traceability

- Main flow and extensions (`UC-17`): `FR-025` to `FR-028`, `FR-053` to
  `FR-056`, `FR-061`, `FR-062`, `NFR-005`, `NFR-011`, `NFR-013`, `SC-005`,
  `SC-013`.

### Success Criteria *(mandatory)*

#### Measurable Outcomes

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

## Part III - Local Enforcement and Compliance (UC-18 to UC-26)


**Feature Branch**: `001-026-alpr-system`  
**Created**: 2026-03-12  
**Status**: Draft  
**Input**: User description: "The target for this action is the remaining user cases and acceptance tests. UC-18 -> UC-26, AT-18 -> AT-26. Use the directories 001-026-alpr-system and 001-026-alpr-system as references on how to structure everything. Follow their formmating as close as possible."

### User Scenarios & Testing *(mandatory)*

**Canonical Artifact Rule**: Repository-level use case documents live in
`/Automated-License-Plate-Recognition/UC_Scenarios/UC-XX.md`. Matching acceptance test documents live in
`/Automated-License-Plate-Recognition/AT/AT-XX.md` and reuse the same zero-padded `XX` identifier.

**Consulted Source Context**:
- `Automated-License-Plate-Recognition/UC_Scenarios/UC-18.md` through `Automated-License-Plate-Recognition/UC_Scenarios/UC-26.md`
- `Automated-License-Plate-Recognition/AT/AT-18.md` through `Automated-License-Plate-Recognition/AT/AT-26.md`
- `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md` (structure/style reference)
- `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md` (combined-batch structure/style reference)

### Clarifications

#### Session 2026-03-13

- Q: How should recognized plates be compared against the local authorized registry in UC-18? → A: Match normalized canonical plate value using the same jurisdiction-aware normalization rules for recognized plates and registry entries.
- Q: How should UC-25 behave when audit logging fails during an administrative action? → A: Allow the administrative action to complete, but mark the logging failure explicitly and do not represent the action as successfully audited.
- Q: How should the system handle violation records with missing evidence in UC-21 through UC-23? → A: Allow upload and reviewer access to incomplete violation records, but clearly flag missing evidence rather than blocking the record.

#### User Story 14 - UC-18 to UC-20 Local Match and Operator Outcome (Priority: P1)

As a parking enforcement operator, I want recognized plates to be matched
locally and turned into clear authorized or potential-violation outcomes so
that I can continue enforcement even without network connectivity.

**Why this priority**: Local matching and immediate operator outcome are the
core decision path for every scanned vehicle.

**Independent Test**: Validate `AT-18`, `AT-19`, and `AT-20` with online and
offline scans, authorized and unauthorized outcomes, and unavailable or
corrupted local registry conditions.

**Acceptance Scenarios**:

1. **Given** an active scanning session and a locally available authorized
   registry, **When** a recognized plate is found in the registry, **Then** the
   system classifies the plate locally as authorized and shows a clear
   authorized indication without requiring network communication.
2. **Given** an active scanning session and a locally available authorized
   registry, **When** a recognized plate is not found in the registry,
   **Then** the system classifies the plate as unauthorized and creates a local
   potential violation record for enforcement follow-up.
3. **Given** missing, corrupted, or unreadable local registry data, **When** a
   plate is recognized, **Then** the system does not produce a false authorized
   or unauthorized result and does not generate a violation record from an
   unverified match state.

---

#### User Story 15 - UC-21 to UC-23 Evidence Capture, Queueing, and Reviewer Access (Priority: P1)

As an operator and reviewer, I want violations to carry supporting evidence,
upload reliably after connectivity interruptions, and remain reviewable through
authorized access so that enforcement decisions are supportable end to end.

**Why this priority**: Potential violations have limited operational value
without captured proof, reliable delivery, and reviewer access to the uploaded
record.

**Independent Test**: Validate `AT-21`, `AT-22`, and `AT-23` for complete
evidence capture, offline queueing, resumed upload, and reviewer access,
including authentication, authorization, missing evidence, and retrieval
failure paths.

**Acceptance Scenarios**:

1. **Given** an unauthorized plate outcome, **When** a violation record is
   created, **Then** the system captures and associates the required supporting
   evidence, stores the record locally, and omits optional location data when
   policy or device settings do not allow it.
2. **Given** a locally stored violation record, **When** connectivity is
   unavailable or interrupted, **Then** the system retains the record locally,
   retries upload when connectivity returns, and does not falsely mark the
   record as uploaded before acknowledgement.
3. **Given** an uploaded violation record and an authorized reviewer,
   **When** the reviewer accesses the review workflow, **Then** the system
   allows the reviewer to view the violation and its available supporting
   evidence while preventing access by unauthenticated or unauthorized users.

---

#### User Story 16 - UC-24 Data Protection Controls (Priority: P1)

As an admin responsible for system security, I want sensitive data protected in
transit and at rest so that registry, violation, evidence, and account data are
not exposed during storage or transfer.

**Why this priority**: Data protection is a non-negotiable control for all
operational and review workflows.

**Independent Test**: Validate `AT-24` by verifying encrypted transport,
encrypted stored data, blocked unencrypted transmission attempts, and detectable
misconfiguration/failure conditions.

**Acceptance Scenarios**:

1. **Given** sensitive data moving between system components, **When** data is
   transmitted, **Then** it travels over an encrypted channel and is not exposed
   in plaintext.
2. **Given** sensitive data stored on device or in centralized storage,
   **When** storage occurs, **Then** the data remains protected at rest and is
   not readable through direct unauthorized inspection.
3. **Given** a transport or storage encryption misconfiguration, **When** the
   system attempts to transmit or store sensitive data, **Then** the insecure
   path is blocked or flagged rather than silently leaving data unprotected.

---

#### User Story 17 - UC-25 Administrative Accountability (Priority: P2)

As an admin, I want access events and administrative actions logged so that the
system maintains a reliable accountability record for privileged activity.

**Why this priority**: Administrative accountability is required for audit and
oversight, but it depends on the core enforcement flow already being present.

**Independent Test**: Validate `AT-25` for successful and failed login events,
successful and failed administrative actions, and logging-failure handling.

**Acceptance Scenarios**:

1. **Given** an admin login attempt or administrative action, **When** the
   event is processed, **Then** the system records a persistent audit entry that
   reflects the event outcome.
2. **Given** a failed login attempt or failed administrative action, **When**
   the system processes the failure, **Then** the audit trail still records the
   attempted privileged activity without altering protected data.
3. **Given** a logging subsystem failure, **When** an auditable event occurs,
   **Then** the system does not fabricate a successful audit record or leave a
   corrupted partial entry.

---

#### User Story 18 - UC-26 Retention and Minimization Enforcement (Priority: P2)

As an admin responsible for privacy and legal compliance, I want the system to
enforce retention and minimization rules so that only necessary data is kept
for the allowed period.

**Why this priority**: Compliance controls are essential, but they build on the
existence of stored operational and audit data.

**Independent Test**: Validate `AT-26` for deletion or archival after
retention thresholds, preservation of in-policy records, and exclusion of
unnecessary stored fields.

**Acceptance Scenarios**:

1. **Given** stored data that has exceeded its policy-defined retention
   threshold, **When** retention enforcement runs, **Then** the system deletes
   or archives the data according to policy and removes it from active use.
2. **Given** stored data that remains within its allowed retention period,
   **When** retention enforcement runs, **Then** the system preserves the data
   and does not remove it prematurely.
3. **Given** new or updated stored records, **When** the system persists them,
   **Then** only policy-permitted fields are retained and unnecessary data is
   excluded.

### Scope

- In scope for this batch: `UC-18`, `UC-19`, `UC-20`, `UC-21`, `UC-22`,
  `UC-23`, `UC-24`, `UC-25`, `UC-26`.
- In scope for this batch: `AT-18` through `AT-26` traceability and derived
  requirement coverage.
- Out of scope for this batch: user stories beyond `UC-26` and any ticket
  issuance decision workflow not explicitly covered by `UC-23`.
- Out of scope for this batch: new mobile platform support, new registry-authoring
  workflows, and policy-authoring workflows beyond enforcement of already
  defined rules.

#### Story Scope Summary

- **UC-18**: On-device matching of recognized plates against the synced
  authorized registry, including missing/corrupted registry handling.
- **UC-19**: Clear operator indication for authorized plates during scanning,
  with no false authorized signal when matching is unavailable.
- **UC-20**: Potential violation record creation for unauthorized plates only,
  including storage-failure handling.
- **UC-21**: Evidence capture and association for potential violations,
  including plate crop, scene image, timestamp, confidence, and conditional
  location.
- **UC-22**: Local queueing and later upload of violations/evidence across
  offline, interrupted-upload, rejection, and trigger-failure conditions.
- **UC-23**: Authorized reviewer access to uploaded violations and supporting
  evidence, including empty-state and retrieval-error handling.
- **UC-24**: Encryption of sensitive data in transit and at rest, plus blocking
  or detection of insecure transport/storage conditions.
- **UC-25**: Persistent logging of access events and administrative actions,
  including successful and failed outcomes.
- **UC-26**: Automated retention and minimization enforcement for stored data,
  including deletion, archival, preservation, and excess-field prevention.

#### Traceability Summary

- **User Story 14 (`UC-18..20`)**: `FR-001..FR-010`, `NFR-001`, `SC-001`
- **User Story 15 (`UC-21..23`)**: `FR-011..FR-022`, `NFR-002`, `NFR-003`,
  `NFR-004`, `SC-001`, `SC-002`
- **User Story 16 (`UC-24`)**: `FR-023..FR-026`, `NFR-005`, `SC-003`
- **User Story 17 (`UC-25`)**: `FR-027..FR-030a`, `NFR-004a`, `NFR-005`,
  `SC-004`
- **User Story 18 (`UC-26`)**: `FR-031..FR-035`, `NFR-005`, `SC-005`,
  `SC-006`

#### Edge Cases

- Local registry missing, unreadable, corrupted, or stale when a plate is
  recognized.
- Authorized plates incorrectly treated as unauthorized due to unavailable
  matching state.
- Unauthorized plates failing to create a violation because local persistence is
  unavailable.
- Plate crop or scene image capture failure while other evidence elements
  succeed.
- Location capture disallowed by policy or unavailable due to device settings.
- Interrupted upload causing duplicate or partial transfer risk.
- Backend rejection or retrieval failure after local evidence has already been
  captured.
- Reviewer authentication succeeds but reviewer authorization fails.
- Sensitive data transport attempted without encryption or with invalid trust
  state.
- Retention enforcement failing, over-deleting, or leaving expired data in the
  active dataset.
- Minimization controls allowing extra fields that should not persist.

#### Dependencies & Assumptions

- `UC-17` synchronization has already produced the local authorized registry
  required for `UC-18` through `UC-20`.
- Plate recognition has already produced a plate string before the local
  matching workflow described in this batch begins.
- Jurisdiction-aware normalization rules are available before local plate
  comparison and apply consistently to recognized plate values and registry
  entries.
- Reviewer access in `UC-23` depends on successfully uploaded violation records
  from `UC-22`.
- Policy rules for encryption, auditability, retention, archival, and
  minimization are defined outside this batch and enforced here as system
  behavior.
- When location capture is disallowed or unavailable, violation processing still
  proceeds using the remaining required evidence fields.

#### Terminology

- **Authorized indication**: an operator-visible status treatment that includes
  the text label `Authorized` plus a distinct non-color-only visual treatment
  not used for unresolved or unauthorized states.
- **Explicit state**: a named, user-visible state such as `pending upload`,
  `upload failed`, `access denied`, `no violations available`, or
  `not successfully audited`.
- **Safe failure**: a failure outcome that prevents false authorization,
  false upload success, stale-data leakage, or corrupted record state.
- **Incomplete evidence**: a violation record where one or more required
  evidence elements are missing, with the missing elements identified by name.

### Story-Specific Sections

#### UC-18

The app matches each recognized plate against the synchronized local authorized
registry and returns an immediate authorized or unauthorized outcome without
depending on network availability. Matching uses the same jurisdiction-aware
canonical normalization rules for recognized plate values and registry entries.
Missing, stale, or corrupted local registry data must prevent a false result
rather than forcing an incorrect decision.

#### UC-19

When local matching confirms a plate as authorized, the scanning interface
provides an authorized indication consisting of the text label `Authorized`
plus a distinct non-color-only status treatment. If matching does not confirm
authorization, the interface must not emit a misleading authorized signal or
reuse the same status treatment.

#### UC-20

When local matching determines a recognized plate is unauthorized, the app
creates a local potential violation record for downstream evidence capture and
enforcement handling. Authorized or indeterminate outcomes must not create that
record.

#### UC-21

Each locally generated violation record is enriched with supporting evidence:
plate crop, scene image, timestamp, recognition confidence, and location when
allowed. Missing evidence elements must be accurately represented, must not be
cross-associated with another violation, and do not block the record from later
upload or review when they are clearly flagged as incomplete.

#### UC-22

Violation records and evidence remain durable across unreliable connectivity.
Offline records are queued locally, online records may upload immediately, and
all upload outcomes remain explicit so pending records are never mistaken for
successfully transmitted records.

#### UC-23

Authorized reviewers can access uploaded violations and available supporting
evidence to support decision-making. The workflow must protect data from
unauthenticated or unauthorized access and clearly surface empty, retrieval
failure, and incomplete-evidence states.

#### UC-24

Sensitive system data remains protected during transmission and storage. The
system must reject insecure communication/storage paths or make non-compliant
states detectable rather than silently proceeding.

#### UC-25

Admin access events and administrative actions create a persistent accountability
trail that records successful and failed attempts. Logging failure must remain
detectable, must not create misleading or corrupted audit artifacts, and must
be surfaced explicitly even if the underlying administrative action completes.

#### UC-26

Stored operational, evidence, and audit data are subject to retention and
minimization policy enforcement so expired data leaves active use on time and
unnecessary fields do not persist. For this batch, the default active policy is
90-day retention for violation and evidence records and 365-day retention for
audit records, unless a superseding approved policy is configured before
release.

### Requirements *(mandatory)*

#### Functional Requirements

- **FR-001**: The system MUST compare each recognized plate against the locally
  stored authorized registry and produce an authorization outcome without
  requiring network communication.
- **FR-001a**: The system MUST normalize the recognized plate value and the
  local registry value using the same jurisdiction-aware canonical rules before
  determining whether the plate is authorized.
- **FR-002**: The system MUST produce an authorized outcome only when the
  recognized plate is confirmed by the local registry.
- **FR-003**: The system MUST produce an unauthorized outcome only when the
  recognized plate is confirmed as absent from the local registry.
- **FR-004**: If the local registry is missing, unreadable, or corrupted, the
  system MUST withhold authorized and unauthorized outcomes and MUST prevent
  violation creation from that unresolved state.
- **FR-004a**: If the local registry is present but stale beyond the currently
  approved freshness window, the system MUST treat the match state as unresolved
  and MUST NOT emit an authorized indication or create a violation record from
  that stale state. For this batch, the freshness window defaults to 24 hours
  since the last successful registry sync unless a superseding approved policy
  is configured before release.
- **FR-005**: The system MUST present a clear authorized indication during
  scanning when a plate is locally confirmed as authorized.
- **FR-005a**: The authorized indication MUST include the visible text label
  `Authorized` and a distinct non-color-only visual treatment that is not used
  for unresolved or unauthorized outcomes.
- **FR-006**: The system MUST prevent any authorized indication when matching is
  unavailable or when a plate is not confirmed as authorized.
- **FR-007**: The system MUST generate a potential violation record when a plate
  is locally confirmed as unauthorized.
- **FR-008**: The system MUST NOT generate a potential violation record for
  locally confirmed authorized plates or for unresolved match states.
- **FR-009**: The system MUST store each generated potential violation record
  locally before it is eligible for upload or reviewer access.
- **FR-010**: If local violation persistence fails, the system MUST prevent the
  record from appearing stored or uploaded successfully.

- **FR-011**: The system MUST capture a plate crop image, a scene image, a
  capture timestamp, and the recognition confidence value for each stored
  violation record.
- **FR-012**: The system MUST capture location data for a stored violation
  record only when location capture is permitted and available.
- **FR-013**: If an evidence element cannot be captured, the system MUST record
  that the element is missing or incomplete and MUST NOT substitute unrelated
  data.
- **FR-014**: The system MUST associate each captured evidence element with the
  correct violation record and MUST prevent cross-association between records.
- **FR-014a**: A violation record with missing evidence MAY still be stored,
  uploaded, and presented for review, but the missing evidence state MUST be
  explicit at each stage.
- **FR-015**: The system MUST queue locally stored violation records for later
  upload whenever immediate upload cannot be completed.
- **FR-016**: The system MUST upload queued violation records after connectivity
  is restored and an upload acknowledgement is received.
- **FR-017**: The system MUST keep a queued violation in a pending or failed
  state when upload is interrupted or rejected and MUST NOT mark it as uploaded
  without acknowledgement.
- **FR-018**: The system MUST support immediate upload of new violation records
  when connectivity is available and upload succeeds.

- **FR-019**: The system MUST require reviewer authentication before violation
  records or supporting evidence can be accessed for review.
- **FR-020**: The system MUST restrict reviewer access to authorized reviewer
  roles and deny violation access to authenticated users without the required
  privileges.
- **FR-021**: The system MUST display uploaded violation details together with
  all available supporting evidence for authorized reviewers.
- **FR-021a**: When supporting evidence is incomplete, the system MUST show
  which evidence elements are missing and MUST NOT imply that the record is
  complete.
- **FR-022**: If no uploaded violations are available or retrieval fails, the
  system MUST show an accurate empty or failure state without displaying stale,
  partial, or unrelated data.

- **FR-023**: The system MUST protect sensitive data transmitted between system
  components through encrypted transport.
- **FR-024**: The system MUST protect sensitive data stored on device and in
  centralized storage from plaintext exposure at rest.
- **FR-025**: The system MUST block or explicitly flag attempted transmission of
  sensitive data over an unprotected channel.
- **FR-026**: The system MUST block or explicitly flag storage of sensitive data
  when required at-rest protection is unavailable or misconfigured.

- **FR-027**: The system MUST record successful admin logins and successful
  administrative actions in a persistent audit trail.
- **FR-028**: The system MUST record failed login attempts and failed
  administrative actions in a persistent audit trail when those events are
  subject to accountability review.
- **FR-029**: Each audit entry MUST identify the actor, action type, outcome,
  target resource or access event, and event time.
- **FR-030**: If audit recording fails, the system MUST NOT present a fabricated
  successful audit entry or a corrupted partial entry as valid history.
- **FR-030a**: If audit recording fails during an administrative action, the
  system MUST allow the underlying action outcome to remain accurate while
  explicitly marking that the event was not successfully audited.

- **FR-031**: The system MUST enforce policy-defined retention actions for data
  that exceeds its allowed retention threshold.
- **FR-031a**: Unless a superseding approved policy is configured before
  release, violation records and evidence bundles MUST use a 90-day retention
  threshold and audit records MUST use a 365-day retention threshold.
- **FR-032**: Retention enforcement MUST preserve data that remains within the
  allowed retention period.
- **FR-033**: When policy requires archival instead of deletion, the system MUST
  remove expired data from active operational access while preserving it only in
  its permitted archival context.
- **FR-034**: The system MUST enforce minimization rules so that only
  policy-permitted fields are retained in persistent storage.
- **FR-034a**: For this batch, policy-permitted fields are limited to:
  normalized plate value, decision outcome, timestamps, evidence references,
  evidence completeness state, reviewer-access metadata, audit actor/action/
  outcome metadata, and retention-policy metadata. Raw or auxiliary fields that
  are not required for enforcement proof, review, audit, or retention
  processing MUST NOT persist.
- **FR-035**: If retention enforcement fails, the system MUST leave the record
  in an observable failed state without partially deleting or corrupting it.

#### Non-Functional Requirements *(mandatory)*

- **NFR-001**: For locally matchable plates, the operator MUST receive an
  authorized, unauthorized, or unresolved outcome within 500 ms p95 so scanning
  can continue without a manual wait for each plate.
- **NFR-002**: The system MUST preserve violation and evidence durability across
  temporary connectivity loss, upload interruption, and retried delivery.
- **NFR-003**: The system MUST preserve evidence and audit integrity so records
  are not silently altered, cross-associated, or partially represented as
  complete.
- **NFR-004**: Reviewer and admin workflows MUST provide explicit, low-ambiguity
  status feedback for access denial, empty data, upload state, and protection
  failures.
- **NFR-004a**: Admin workflows MUST expose audit-recording failures as an
  explicit operational status so reviewers do not mistake unaudited actions for
  successfully audited ones.
- **NFR-004b**: Status feedback for operator, reviewer, and admin workflows
  MUST use named visible states rather than color or icon alone, and MUST
  distinguish at minimum: `Authorized`, `Unresolved`, `Pending Upload`,
  `Upload Failed`, `Access Denied`, `No Violations Available`, and
  `Not Successfully Audited`.
- **NFR-004c**: Reviewer list/detail workflows and other browser-based status
  retrieval paths MUST return success or an explicit failure/empty state within
  5 seconds p95.
- **NFR-005**: Compliance controls MUST be demonstrably reviewable through
  observable outcomes for encryption, logging, retention, and minimization
  enforcement.

#### Key Entities *(include if feature involves data)*

- **LocalAuthorizedRegistrySnapshot**: The locally stored set of authorized
  plates used to determine authorized or unauthorized outcomes during scanning.
- **MatchOutcome**: The result of local plate comparison, including authorized,
  unauthorized, or unresolved states.
- **PotentialViolationRecord**: The locally stored enforcement record created
  only after an unauthorized match outcome is confirmed.
- **ViolationEvidenceBundle**: The collection of proof elements associated with
  one potential or uploaded violation record, including images and metadata.
- **QueuedViolationUpload**: A violation record awaiting upload or retry after
  an interrupted or rejected transmission.
- **ReviewerViolationView**: The reviewer-facing representation of an uploaded
  violation and its available supporting evidence.
- **AuditEntry**: The persistent accountability record for admin access events
  and administrative actions.
- **RetentionPolicyRule**: The rule defining how long a data category may
  persist and whether expiry leads to deletion or archival.

### Success Criteria *(mandatory)*

#### Measurable Outcomes

- **SC-001**: In acceptance validation aligned to `AT-18` through `AT-23`,
  100% of tested authorized, unauthorized, offline, missing-registry, and
  reviewer-access scenarios produce the correct observable outcome with no
  false authorized indication and no false uploaded state.
- **SC-002**: In acceptance validation aligned to `AT-21` and `AT-22`, 100% of
  tested violations that include complete required evidence remain retrievable
  with the same associated evidence after local storage and after acknowledged
  upload.
- **SC-003**: In acceptance validation aligned to `AT-24`, 100% of tested
  sensitive-data transport and storage paths use protected handling, and 0 test
  cases allow silent plaintext exposure.
- **SC-004**: In acceptance validation aligned to `AT-25`, 100% of tested
  auditable admin events that are expected to log create a persistent entry with
  actor, action, outcome, and time details.
- **SC-005**: In acceptance validation aligned to `AT-26`, 100% of tested
  expired records are removed from active use according to policy, and 0
  in-policy records are deleted or archived prematurely.
- **SC-006**: In minimization validation aligned to `AT-26.3` and `AT-26.6`,
  100% of sampled stored records retain only policy-permitted fields.
