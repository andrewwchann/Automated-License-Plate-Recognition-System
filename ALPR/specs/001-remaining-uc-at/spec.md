# Feature Specification: UC-18 to UC-26 Local Enforcement and Compliance Batch

**Feature Branch**: `001-remaining-uc-at`  
**Created**: 2026-03-12  
**Status**: Draft  
**Input**: User description: "The target for this action is the remaining user cases and acceptance tests. UC-18 -> UC-26, AT-18 -> AT-26. Use the directories 001-009-admin-workflows and 010-017-app as references on how to structure everything. Follow their formmating as close as possible."

## User Scenarios & Testing *(mandatory)*

**Canonical Artifact Rule**: Repository-level use case documents live in
`/UC_Scenarios/UC-XX.md`. Matching acceptance test documents live in
`/AT/AT-XX.md` and reuse the same zero-padded `XX` identifier.

**Consulted Source Context**:
- `UC_Scenarios/UC-18.md` through `UC_Scenarios/UC-26.md`
- `AT/AT-18.md` through `AT/AT-26.md`
- `specs/001-009-admin-workflows/spec.md` (structure/style reference)
- `specs/010-017-app/spec.md` (combined-batch structure/style reference)

## Clarifications

### Session 2026-03-13

- Q: How should recognized plates be compared against the local authorized registry in UC-18? → A: Match normalized canonical plate value using the same jurisdiction-aware normalization rules for recognized plates and registry entries.
- Q: How should UC-25 behave when audit logging fails during an administrative action? → A: Allow the administrative action to complete, but mark the logging failure explicitly and do not represent the action as successfully audited.
- Q: How should the system handle violation records with missing evidence in UC-21 through UC-23? → A: Allow upload and reviewer access to incomplete violation records, but clearly flag missing evidence rather than blocking the record.

### User Story 1 - UC-18 to UC-20 Local Match and Operator Outcome (Priority: P1)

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

### User Story 2 - UC-21 to UC-23 Evidence Capture, Queueing, and Reviewer Access (Priority: P1)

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

### User Story 3 - UC-24 Data Protection Controls (Priority: P1)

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

### User Story 4 - UC-25 Administrative Accountability (Priority: P2)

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

### User Story 5 - UC-26 Retention and Minimization Enforcement (Priority: P2)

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

## Scope

- In scope for this batch: `UC-18`, `UC-19`, `UC-20`, `UC-21`, `UC-22`,
  `UC-23`, `UC-24`, `UC-25`, `UC-26`.
- In scope for this batch: `AT-18` through `AT-26` traceability and derived
  requirement coverage.
- Out of scope for this batch: user stories beyond `UC-26` and any ticket
  issuance decision workflow not explicitly covered by `UC-23`.
- Out of scope for this batch: new mobile platform support, new registry-authoring
  workflows, and policy-authoring workflows beyond enforcement of already
  defined rules.

### Story Scope Summary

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

### Traceability Summary

- **User Story 1 (`UC-18..20`)**: `FR-001..FR-010`, `NFR-001`, `SC-001`
- **User Story 2 (`UC-21..23`)**: `FR-011..FR-022`, `NFR-002`, `NFR-003`,
  `NFR-004`, `SC-001`, `SC-002`
- **User Story 3 (`UC-24`)**: `FR-023..FR-026`, `NFR-005`, `SC-003`
- **User Story 4 (`UC-25`)**: `FR-027..FR-030a`, `NFR-004a`, `NFR-005`,
  `SC-004`
- **User Story 5 (`UC-26`)**: `FR-031..FR-035`, `NFR-005`, `SC-005`,
  `SC-006`

### Edge Cases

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

### Dependencies & Assumptions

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

### Terminology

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

## Story-Specific Sections

### UC-18

The app matches each recognized plate against the synchronized local authorized
registry and returns an immediate authorized or unauthorized outcome without
depending on network availability. Matching uses the same jurisdiction-aware
canonical normalization rules for recognized plate values and registry entries.
Missing, stale, or corrupted local registry data must prevent a false result
rather than forcing an incorrect decision.

### UC-19

When local matching confirms a plate as authorized, the scanning interface
provides an authorized indication consisting of the text label `Authorized`
plus a distinct non-color-only status treatment. If matching does not confirm
authorization, the interface must not emit a misleading authorized signal or
reuse the same status treatment.

### UC-20

When local matching determines a recognized plate is unauthorized, the app
creates a local potential violation record for downstream evidence capture and
enforcement handling. Authorized or indeterminate outcomes must not create that
record.

### UC-21

Each locally generated violation record is enriched with supporting evidence:
plate crop, scene image, timestamp, recognition confidence, and location when
allowed. Missing evidence elements must be accurately represented, must not be
cross-associated with another violation, and do not block the record from later
upload or review when they are clearly flagged as incomplete.

### UC-22

Violation records and evidence remain durable across unreliable connectivity.
Offline records are queued locally, online records may upload immediately, and
all upload outcomes remain explicit so pending records are never mistaken for
successfully transmitted records.

### UC-23

Authorized reviewers can access uploaded violations and available supporting
evidence to support decision-making. The workflow must protect data from
unauthenticated or unauthorized access and clearly surface empty, retrieval
failure, and incomplete-evidence states.

### UC-24

Sensitive system data remains protected during transmission and storage. The
system must reject insecure communication/storage paths or make non-compliant
states detectable rather than silently proceeding.

### UC-25

Admin access events and administrative actions create a persistent accountability
trail that records successful and failed attempts. Logging failure must remain
detectable, must not create misleading or corrupted audit artifacts, and must
be surfaced explicitly even if the underlying administrative action completes.

### UC-26

Stored operational, evidence, and audit data are subject to retention and
minimization policy enforcement so expired data leaves active use on time and
unnecessary fields do not persist. For this batch, the default active policy is
90-day retention for violation and evidence records and 365-day retention for
audit records, unless a superseding approved policy is configured before
release.

## Requirements *(mandatory)*

### Functional Requirements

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

### Non-Functional Requirements *(mandatory)*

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

### Key Entities *(include if feature involves data)*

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

## Success Criteria *(mandatory)*

### Measurable Outcomes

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
