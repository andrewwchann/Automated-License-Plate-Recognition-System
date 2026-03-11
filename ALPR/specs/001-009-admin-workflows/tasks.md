# Tasks: Admin Portal Registry Operations

**Input**: Design documents from `/specs/001-009-admin-workflows/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`,
`contracts/admin-portal-api.openapi.yaml`, `quickstart.md`

**Tests**: Tests are required for every user story in this batch. Each story
includes backend contract and integration coverage plus admin-web unit or
browser coverage needed to prove the story independently.

**Organization**: Tasks are grouped by user story so each workflow can be
implemented, validated, and handed off independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete
  tasks)
- **[Story]**: User story label (`[US1]` ... `[US9]`) for story-phase tasks
- Every task includes an exact file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the backend and admin-web workspace structure and baseline
tooling required by the implementation plan.

- [ ] T001 Create the backend Python project skeleton and dependency manifest in `backend/pyproject.toml`
- [ ] T002 [P] Create the admin web workspace manifest and scripts in `admin-web/package.json`
- [ ] T003 [P] Create shared environment templates for backend and admin web in `backend/.env.example` and `admin-web/.env.example`
- [ ] T004 [P] Configure backend linting, typing, and test settings in `backend/ruff.toml`, `backend/mypy.ini`, and `backend/pytest.ini`
- [ ] T005 [P] Configure admin-web TypeScript, Vite, Vitest, and Playwright in `admin-web/tsconfig.json`, `admin-web/vite.config.ts`, `admin-web/vitest.config.ts`, and `admin-web/playwright.config.ts`
- [ ] T006 Create local developer infrastructure and README notes in `docker-compose.yml` and `README.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build the shared backend and admin-web foundations that all user
stories depend on.

**⚠️ CRITICAL**: No user story work should start until this phase is complete.

- [ ] T007 Create the FastAPI application bootstrap and router registration in `backend/src/app.py`
- [ ] T008 [P] Create backend configuration, secrets loading, and dependency wiring in `backend/src/lib/settings.py`
- [ ] T009 [P] Create SQLAlchemy base metadata, engine, and session management in `backend/src/lib/db.py`
- [ ] T010 Create the initial Alembic environment and baseline migration in `backend/alembic/env.py` and `backend/alembic/versions/0001_initial_foundation.py`
- [ ] T011 [P] Create shared backend error models, exception handlers, and API response helpers in `backend/src/lib/errors.py`
- [ ] T012 [P] Create the `AuditLogEntry` model plus audit logging service and persistence helpers in `backend/src/models/audit_log_entry.py` and `backend/src/services/audit_service.py`
- [ ] T013 [P] Create object storage and signed-download abstractions in `backend/src/lib/object_storage.py`
- [ ] T014 [P] Create background job persistence primitives for uploads and exports in `backend/src/jobs/job_store.py`
- [ ] T015 Create the admin SPA shell, router, auth guard, and query client setup in `admin-web/src/main.tsx`, `admin-web/src/routes/index.tsx`, and `admin-web/src/lib/queryClient.ts`
- [ ] T016 [P] Create the shared admin API client, error boundary, and table/filter utilities in `admin-web/src/services/apiClient.ts`, `admin-web/src/components/AppErrorBoundary.tsx`, and `admin-web/src/lib/tableState.ts`

**Checkpoint**: Foundation ready. User story phases can now proceed in priority
order or in parallel if staffed carefully.

---

## Phase 3: User Story 1 - Admin Authenticates to the Portal (Priority: P1) 🎯 MVP

**Goal**: Deliver secure admin login, admin-only gating, non-admin redirect
handling, and the external password-reset entry point.

**Independent Test**: A valid admin can sign in and reach the admin landing
page; invalid, disabled, and non-admin users are blocked with the expected
feedback and redirects.

### Tests for User Story 1

- [ ] T017 [P] [US1] Add contract tests for `POST /auth/login` in `backend/tests/contract/test_auth_login.py`
- [ ] T018 [P] [US1] Add backend integration tests for session creation, non-admin denial, and suspicious-threshold audit behavior in `backend/tests/integration/test_auth_login_flow.py`
- [ ] T019 [P] [US1] Add admin-web unit tests for the login form and password-reset entry point in `admin-web/tests/unit/login-page.test.tsx`
- [ ] T020 [P] [US1] Add Playwright coverage for admin login, non-admin redirect, and reset-link navigation in `admin-web/tests/e2e/auth-login.spec.ts`

### Implementation for User Story 1

- [ ] T021 [P] [US1] Create the `UserAccount` and `AuthSession` models in `backend/src/models/user_account.py` and `backend/src/models/auth_session.py`
- [ ] T022 [P] [US1] Create auth request and response schemas from the contract in `backend/src/api/schemas/auth.py`
- [ ] T023 [US1] Implement the external-auth adapter and admin session policy in `backend/src/services/auth_service.py`
- [ ] T024 [US1] Implement the login route and session cookie handling in `backend/src/api/routes/auth.py`
- [ ] T025 [US1] Implement the login page, reset-link handling, and non-admin redirect UX in `admin-web/src/pages/LoginPage.tsx` and `admin-web/src/routes/ProtectedRoute.tsx`
- [ ] T026 [US1] Implement the admin landing page and authenticated shell navigation in `admin-web/src/pages/AdminDashboardPage.tsx` and `admin-web/src/components/AdminShell.tsx`

**Checkpoint**: User Story 1 is independently functional and can serve as the
MVP entry point.

---

## Phase 4: User Story 2 - Admin Uploads and Updates the Authorized Plate Registry (Priority: P1)

**Goal**: Deliver jurisdiction-scoped registry upload, review, commit, cancel,
unknown-status recovery, and version creation for CSV/XLSX imports.

**Independent Test**: Admin uploads replace and merge files, reviews accepted
and rejected rows, commits or cancels, and sees correct versioning and recovery
behavior.

### Tests for User Story 2

- [ ] T027 [P] [US2] Add contract tests for registry upload, review, and commit endpoints in `backend/tests/contract/test_registry_upload_contract.py`
- [ ] T028 [P] [US2] Add backend integration tests for replace, merge, cancel, commit failure, and unknown-status recovery in `backend/tests/integration/test_registry_upload_flow.py`
- [ ] T029 [P] [US2] Add admin-web unit tests for upload form state, review summary decisions, and unknown-status messaging in `admin-web/tests/unit/registry-upload-page.test.tsx`
- [ ] T030 [P] [US2] Add Playwright coverage for upload review, commit accepted rows, cancel, and failed upload recovery in `admin-web/tests/e2e/registry-upload.spec.ts`

### Implementation for User Story 2

- [ ] T031 [P] [US2] Create the `Jurisdiction`, `RegistryUpload`, `RegistryVersion`, `AuthorizedPlateRecord`, and `RegistryUploadRowResult` models in `backend/src/models/jurisdiction.py`, `backend/src/models/registry_upload.py`, `backend/src/models/registry_version.py`, `backend/src/models/authorized_plate_record.py`, and `backend/src/models/registry_upload_row_result.py`
- [ ] T032 [P] [US2] Create registry upload and commit schemas from the contract in `backend/src/api/schemas/registry_upload.py`
- [ ] T033 [P] [US2] Implement repository helpers for jurisdiction-scoped registry uploads, row-review persistence, authorized-plate writes, and version activation in `backend/src/repositories/registry_repository.py`
- [ ] T034 [US2] Implement upload parsing, review-state persistence, canonical normalization, metadata validation, commit, cancel, and version creation in `backend/src/services/registry_upload_service.py`
- [ ] T035 [US2] Implement registry upload and commit routes in `backend/src/api/routes/registry_uploads.py`
- [ ] T036 [US2] Implement the registry upload page, review summary page, and commit/cancel actions in `admin-web/src/pages/RegistryUploadPage.tsx` and `admin-web/src/pages/RegistryUploadReviewPage.tsx`

**Checkpoint**: Registry upload and update workflows are independently usable,
including safe recovery from failure or unknown commit state.

---

## Phase 5: User Story 4 - Uploaded Plate Data Is Validated and Normalized (Priority: P1)

**Goal**: Apply canonical normalization, row-level validation, row rejection,
and review-time normalization visibility consistently across uploads.

**Independent Test**: A mixed-format file produces canonical accepted rows,
stable row-level rejection reasons, and before/after normalization values for
changed accepted rows.

### Tests for User Story 4

- [ ] T037 [P] [US4] Add backend contract tests for normalization and row-result payload shape in `backend/tests/contract/test_registry_validation_contract.py`
- [ ] T038 [P] [US4] Add backend integration tests for normalization, invalid metadata rejection, and duplicate resolution in `backend/tests/integration/test_registry_validation_and_normalization.py`
- [ ] T039 [P] [US4] Add admin-web unit tests for row-result rendering, before-or-after normalization display, and rejection messaging in `admin-web/tests/unit/registry-review-summary.test.tsx`
- [ ] T040 [P] [US4] Add Playwright coverage for mixed-validity upload review and normalization outcomes in `admin-web/tests/e2e/registry-normalization.spec.ts`

### Implementation for User Story 4

- [ ] T041 [P] [US4] Extract reusable normalization policy helpers from upload processing into `backend/src/services/plate_normalization_service.py`
- [ ] T042 [P] [US4] Add explicit alias-mapping and token-vocabulary validation helpers in `backend/src/lib/upload_aliases.py` and `backend/src/lib/format_rule_tokens.py`
- [ ] T043 [US4] Refine upload processing to use the shared normalization services, enforce before-or-after reporting, and harden invalid-metadata rejection behavior in `backend/src/services/registry_upload_service.py`
- [ ] T044 [US4] Implement frontend review components for accepted and rejected row results in `admin-web/src/components/registry/UploadRowResultTable.tsx`
- [ ] T045 [US4] Implement shared admin-web normalization formatting helpers in `admin-web/src/lib/plateFormatting.ts`

**Checkpoint**: Upload validation and normalization can be demonstrated
independently from the rest of the rule-management stories.

---

## Phase 6: User Story 7 - Admin Manages User Roles (Priority: P1)

**Goal**: Deliver role listing and role-change management for existing users,
including self-change blocking, last-admin protection, next-login enforcement,
and success auditing.

**Independent Test**: Admin changes another user’s role, sees confirmation that
it applies on next login, and cannot perform invalid or self-role changes.

### Tests for User Story 7

- [ ] T046 [P] [US7] Add contract tests for user listing and role-change endpoints in `backend/tests/contract/test_user_role_management_contract.py`
- [ ] T047 [P] [US7] Add backend integration tests for self-change blocking, last-admin protection, and next-login application in `backend/tests/integration/test_user_role_management.py`
- [ ] T048 [P] [US7] Add admin-web unit tests for the user-management table and role-change confirmation UX in `admin-web/tests/unit/user-management-page.test.tsx`
- [ ] T049 [P] [US7] Add Playwright coverage for successful and blocked role changes in `admin-web/tests/e2e/user-role-management.spec.ts`

### Implementation for User Story 7

- [ ] T050 [P] [US7] Create user-management schemas and result payloads in `backend/src/api/schemas/users.py`
- [ ] T051 [P] [US7] Implement user listing and role-change repository logic in `backend/src/repositories/user_repository.py`
- [ ] T052 [US7] Implement role-change validation and audit behavior in `backend/src/services/user_role_service.py`
- [ ] T053 [US7] Implement the user listing and role-change routes in `backend/src/api/routes/users.py`
- [ ] T054 [US7] Implement the user-management page and role-change dialog in `admin-web/src/pages/UserManagementPage.tsx` and `admin-web/src/components/users/RoleChangeDialog.tsx`

**Checkpoint**: Role management is independently functional and preserves the
admin security boundary.

---

## Phase 7: User Story 3 - Admin Reviews Registry and Enforcement Records (Priority: P2)

**Goal**: Deliver list and detail views for registry and enforcement records
with filtering, sorting, pagination, retry, safe empty states, and redaction.

**Independent Test**: Admin loads both datasets, filters and sorts them,
handles pagination and retry states, and opens permitted details with correct
redactions.

### Tests for User Story 3

- [ ] T055 [P] [US3] Add contract tests for registry and enforcement record list and detail endpoints in `backend/tests/contract/test_record_review_contract.py`
- [ ] T056 [P] [US3] Add backend integration tests for filtering, pagination, not-found fallback, and detail-view auditing in `backend/tests/integration/test_record_review_flow.py`
- [ ] T057 [P] [US3] Add admin-web unit tests for list filters, retry states, and record detail panels in `admin-web/tests/unit/record-review-pages.test.tsx`
- [ ] T058 [P] [US3] Add Playwright coverage for registry and enforcement review flows in `admin-web/tests/e2e/record-review.spec.ts`

### Implementation for User Story 3

- [ ] T059 [P] [US3] Create the `EnforcementRecord` model and list/detail query schemas in `backend/src/models/enforcement_record.py` and `backend/src/api/schemas/records.py`
- [ ] T060 [P] [US3] Implement registry and enforcement query repositories with pagination and sorting in `backend/src/repositories/record_repository.py`
- [ ] T061 [US3] Implement record review and redaction policy services in `backend/src/services/record_review_service.py`
- [ ] T062 [US3] Implement registry and enforcement record routes in `backend/src/api/routes/records.py`
- [ ] T063 [US3] Implement registry and enforcement list/detail pages in `admin-web/src/pages/RegistryRecordsPage.tsx`, `admin-web/src/pages/EnforcementRecordsPage.tsx`, and `admin-web/src/components/records/RecordDetailDrawer.tsx`

**Checkpoint**: Registry and enforcement review is independently demonstrable
without enabling the rule-editing workflows.

---

## Phase 8: User Story 5 - Admin Configures Jurisdiction Character Constraints (Priority: P2)

**Goal**: Deliver jurisdiction-specific allowed-character and forbidden
substitution editing with conflict blocking, versioning, auditing, and pending
sync status.

**Independent Test**: Admin edits a jurisdiction’s character constraints,
saves valid changes, and sees invalid or conflicting changes blocked while the
prior active set remains intact.

### Tests for User Story 5

- [ ] T064 [P] [US5] Add contract tests for jurisdiction constraint get and save endpoints in `backend/tests/contract/test_constraint_rules_contract.py`
- [ ] T065 [P] [US5] Add backend integration tests for conflict validation, unsupported characters, and pending-sync saves in `backend/tests/integration/test_constraint_rules_flow.py`
- [ ] T066 [P] [US5] Add admin-web unit tests for constraint form validation and pending-sync status rendering in `admin-web/tests/unit/jurisdiction-constraints-page.test.tsx`
- [ ] T067 [P] [US5] Add Playwright coverage for editing and blocking invalid constraint changes in `admin-web/tests/e2e/jurisdiction-constraints.spec.ts`

### Implementation for User Story 5

- [ ] T068 [P] [US5] Create the `JurisdictionConstraintSet` model and schemas in `backend/src/models/jurisdiction_constraint_set.py` and `backend/src/api/schemas/constraint_rules.py`
- [ ] T069 [P] [US5] Implement constraint-set persistence and version lookup in `backend/src/repositories/constraint_repository.py`
- [ ] T070 [US5] Implement constraint validation, symmetric substitution handling, and pending-sync saves in `backend/src/services/constraint_rule_service.py`
- [ ] T071 [US5] Implement jurisdiction constraint routes in `backend/src/api/routes/jurisdiction_constraints.py`
- [ ] T072 [US5] Implement the jurisdiction character constraints page and substitution-group editor in `admin-web/src/pages/JurisdictionConstraintsPage.tsx` and `admin-web/src/components/rules/SubstitutionGroupEditor.tsx`

**Checkpoint**: Character-constraint management is independently testable and
preserves prior active configuration on failure.

---

## Phase 9: User Story 6 - Admin Defines Jurisdiction Format and Length Rules (Priority: P2)

**Goal**: Deliver structured token-pattern and length-rule editing with
cross-rule conflict checks, versioning, auditing, and pending sync behavior.

**Independent Test**: Admin defines valid patterns and length ranges, saves the
rule set, and sees invalid syntax or cross-rule conflicts blocked without
changing the active rules.

### Tests for User Story 6

- [ ] T073 [P] [US6] Add contract tests for jurisdiction format-rule get and save endpoints in `backend/tests/contract/test_format_rules_contract.py`
- [ ] T074 [P] [US6] Add backend integration tests for token-pattern validation, normalized-form checks, and conflict blocking in `backend/tests/integration/test_format_rules_flow.py`
- [ ] T075 [P] [US6] Add admin-web unit tests for format-rule editing and validation feedback in `admin-web/tests/unit/jurisdiction-format-rules-page.test.tsx`
- [ ] T076 [P] [US6] Add Playwright coverage for saving valid rules and rejecting conflicting rule edits in `admin-web/tests/e2e/jurisdiction-format-rules.spec.ts`

### Implementation for User Story 6

- [ ] T077 [P] [US6] Create the `JurisdictionFormatRuleSet` model and schemas in `backend/src/models/jurisdiction_format_rule_set.py` and `backend/src/api/schemas/format_rules.py`
- [ ] T078 [P] [US6] Implement format-rule persistence and active-version lookup in `backend/src/repositories/format_rule_repository.py`
- [ ] T079 [US6] Implement structured token parsing, normalized-form validation, and conflict enforcement in `backend/src/services/format_rule_service.py`
- [ ] T080 [US6] Implement jurisdiction format-rule routes in `backend/src/api/routes/jurisdiction_format_rules.py`
- [ ] T081 [US6] Implement the jurisdiction format rules page and token-pattern editor in `admin-web/src/pages/JurisdictionFormatRulesPage.tsx` and `admin-web/src/components/rules/FormatPatternEditor.tsx`

**Checkpoint**: Format and length rule management is independently functional
and consistent with the validated normalization policy.

---

## Phase 10: User Story 8 - Admin Reviews Audit Logs and Version History (Priority: P2)

**Goal**: Deliver audit-log and registry-version history review with filtering,
detail access auditing, structured change summaries, redaction, and retry-safe
history UX.

**Independent Test**: Admin filters audit and version history, opens details,
sees before-or-after or structured summaries, and handles invalid filters,
redactions, and failed queries safely.

### Tests for User Story 8

- [ ] T082 [P] [US8] Add contract tests for audit-log and registry-version list and detail endpoints in `backend/tests/contract/test_audit_history_contract.py`
- [ ] T083 [P] [US8] Add backend integration tests for history filtering, detail-view auditing, redaction, and retry behavior in `backend/tests/integration/test_audit_history_flow.py`
- [ ] T084 [P] [US8] Add admin-web unit tests for audit and version history filters, detail summaries, and invalid-filter behavior in `admin-web/tests/unit/audit-history-pages.test.tsx`
- [ ] T085 [P] [US8] Add Playwright coverage for audit-log and version-history review in `admin-web/tests/e2e/audit-history.spec.ts`

### Implementation for User Story 8

- [ ] T086 [P] [US8] Create the `AuditLogEntry` schemas and registry-version detail schemas in `backend/src/api/schemas/audit_history.py`
- [ ] T087 [P] [US8] Implement audit-log and version-history query repositories in `backend/src/repositories/audit_repository.py`
- [ ] T088 [US8] Implement history filtering, detail redaction, and view-access auditing in `backend/src/services/audit_history_service.py`
- [ ] T089 [US8] Implement audit-log and registry-version routes in `backend/src/api/routes/audit_history.py`
- [ ] T090 [US8] Implement the audit-log page, registry-version page, and detail drawers in `admin-web/src/pages/AuditLogPage.tsx`, `admin-web/src/pages/RegistryVersionHistoryPage.tsx`, and `admin-web/src/components/audit/HistoryDetailDrawer.tsx`

**Checkpoint**: Audit and version review is independently usable and traceable.

---

## Phase 11: User Story 9 - Admin Exports Events and Violations (Priority: P3)

**Goal**: Deliver filtered CSV/XLSX exports, queued large-export processing,
secure download, 24-hour retention, and redacted export columns.

**Independent Test**: Admin exports events, violations, or both; receives the
expected queued or ready behavior; downloads the file securely; and sees empty,
failed, and redacted export cases handled safely.

### Tests for User Story 9

- [ ] T091 [P] [US9] Add contract tests for export creation, status, listing, and download endpoints in `backend/tests/contract/test_exports_contract.py`
- [ ] T092 [P] [US9] Add backend integration tests for empty exports, queued jobs, redacted columns, expiry, and secure download behavior in `backend/tests/integration/test_export_flow.py`
- [ ] T093 [P] [US9] Add admin-web unit tests for export request controls, queued status, and retry messaging in `admin-web/tests/unit/export-page.test.tsx`
- [ ] T094 [P] [US9] Add Playwright coverage for export request, queued processing, ready download, and empty-result warning in `admin-web/tests/e2e/export-workflow.spec.ts`

### Implementation for User Story 9

- [ ] T095 [P] [US9] Create the `ExportJob` model and export schemas in `backend/src/models/export_job.py` and `backend/src/api/schemas/exports.py`
- [ ] T096 [P] [US9] Implement export-job persistence and retention queries in `backend/src/repositories/export_repository.py`
- [ ] T097 [US9] Implement export generation, queue orchestration, redaction, and signed-download handling in `backend/src/services/export_service.py`
- [ ] T098 [US9] Implement export routes in `backend/src/api/routes/exports.py`
- [ ] T099 [US9] Implement the export request page, export status list, and secure-download UI in `admin-web/src/pages/ExportsPage.tsx` and `admin-web/src/components/exports/ExportStatusTable.tsx`

**Checkpoint**: Export workflows are independently functional on top of the
already-available review and audit data.

---

## Phase 12: Polish & Cross-Cutting Concerns

**Purpose**: Harden the batch across stories, align docs, and validate the
release-ready workflows.

- [ ] T100 [P] Add shared backend observability, structured logging fields, and alert hooks in `backend/src/lib/observability.py`
- [ ] T101 [P] Add shared admin-web loading, empty, retry, and redaction UI primitives in `admin-web/src/components/ux/AsyncState.tsx`
- [ ] T102 Review canonical workflow sources in `UC_Scenarios/UC-01.md` through `UC_Scenarios/UC-09.md` and `AT/AT-01.md` through `AT/AT-09.md` against the implemented batch behavior
- [ ] T103 Update operator-handoff and implementation notes in `specs/001-009-admin-workflows/quickstart.md`, `specs/001-009-admin-workflows/specification-validation.md`, and `specs/001-009-admin-workflows/plan-validation.md`
- [ ] T104 Run the end-to-end validation checklist and record final execution notes in `specs/001-009-admin-workflows/tasks.md`
- [ ] T105 Add backend performance validation for login latency and suspicious-threshold alert triggering in `backend/tests/integration/test_auth_performance.py`
- [ ] T106 Add backend performance validation for registry, enforcement, audit, and version-history query latency budgets in `backend/tests/integration/test_record_query_performance.py`
- [ ] T107 Add backend performance validation for 10,000-row upload review readiness in `backend/tests/integration/test_registry_upload_performance.py`
- [ ] T108 Add backend integration coverage for cancelled or failed role changes preserving prior active role state in `backend/tests/integration/test_user_role_management.py`
- [ ] T109 Add backend integration coverage for constraint and format-rule cancel or failed-save preservation in `backend/tests/integration/test_constraint_rules_flow.py` and `backend/tests/integration/test_format_rules_flow.py`
- [ ] T110 Capture release screenshots for login, upload review, records, rules, audit history, and exports in `docs/screenshots/001-009-admin-workflows/`
- [ ] T111 Review and update user-facing copy notes for admin workflows in `admin-web/src/` and record approved wording changes in `specs/001-009-admin-workflows/plan-validation.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1: Setup** has no dependencies and starts immediately.
- **Phase 2: Foundational** depends on Phase 1 and blocks all story work.
- **Phases 3-6 (P1 stories)** depend on Phase 2 and should be completed before
  lower-priority stories for MVP delivery.
- **Phases 7-10 (P2 stories)** depend on Phase 2 and the shared domain entities
  created earlier, but each remains independently testable.
- **Phase 11 (P3 story)** depends on review and audit data surfaces from prior
  phases.
- **Phase 12: Polish** depends on all desired user stories being complete.

### User Story Dependencies

- **US1**: starts immediately after Foundational and is the MVP entry point.
- **US2**: depends on Foundational and benefits from US1 auth gating. It now
  includes the core registry record, row-result, and normalization prerequisites
  required for upload review and commit behavior.
- **US4**: depends on US2 upload flow because it refines and hardens the
  normalization, alias-mapping, and row-reporting behavior introduced in US2.
- **US7**: depends on US1 auth/session infrastructure but is otherwise
  independent.
- **US3**: depends on US2 and US4 because record review needs committed
  registry and enforcement data structures.
- **US5**: depends on foundational jurisdiction models and should precede or
  coordinate with US6 because of cross-rule conflicts.
- **US6**: depends on US5 conflict checks and shared jurisdiction rule
  versioning patterns.
- **US8**: depends on audit/version records created by US1, US2, US5, US6, and
  US7.
- **US9**: depends on US3 and US8 because exports operate on reviewed
  enforcement data and audited export lifecycle behavior.

### Within Each User Story

- Contract, integration, unit, and browser tests are written before the main
  implementation tasks for that story.
- Models and schemas come before repositories and services.
- Services come before routes and UI wiring.
- UI pages and story-level verification complete the phase.

### Parallel Opportunities

- Setup tasks marked `[P]` can run concurrently once the workspace layout is
  agreed.
- Foundational tasks marked `[P]` can run in parallel across backend and
  admin-web tracks.
- Within each user story, test tasks marked `[P]` can run in parallel.
- Model or schema tasks marked `[P]` can run in parallel with page-shell work
  for the same story when they touch different files.
- US5 and US6 can be staffed in parallel after the shared jurisdiction model is
  available, with explicit coordination on cross-rule validation.

---

## Parallel Example: User Story 2

```bash
# Backend contract and integration coverage
Task: "Add contract tests for registry upload, review, and commit endpoints in backend/tests/contract/test_registry_upload_contract.py"
Task: "Add backend integration tests for replace, merge, cancel, commit failure, and unknown-status recovery in backend/tests/integration/test_registry_upload_flow.py"

# UI and schema work in parallel
Task: "Create registry upload and commit schemas from the contract in backend/src/api/schemas/registry_upload.py"
Task: "Implement the registry upload page, review summary page, and commit/cancel actions in admin-web/src/pages/RegistryUploadPage.tsx and admin-web/src/pages/RegistryUploadReviewPage.tsx"
```

---

## Parallel Example: User Story 8

```bash
# History view tests in parallel
Task: "Add contract tests for audit-log and registry-version list and detail endpoints in backend/tests/contract/test_audit_history_contract.py"
Task: "Add admin-web unit tests for audit and version history filters, detail summaries, and invalid-filter behavior in admin-web/tests/unit/audit-history-pages.test.tsx"

# Backend and UI details in parallel
Task: "Implement audit-log and version-history query repositories in backend/src/repositories/audit_repository.py"
Task: "Implement the audit-log page, registry-version page, and detail drawers in admin-web/src/pages/AuditLogPage.tsx, admin-web/src/pages/RegistryVersionHistoryPage.tsx, and admin-web/src/components/audit/HistoryDetailDrawer.tsx"
```

---

## Implementation Strategy

### MVP First

1. Complete **Phase 1: Setup**
2. Complete **Phase 2: Foundational**
3. Complete **Phase 3: User Story 1**
4. Complete **Phase 4: User Story 2**
5. Complete **Phase 5: User Story 4**
6. Complete **Phase 6: User Story 7**
7. Validate the batch as the P1 admin MVP before continuing

### Incremental Delivery

1. Deliver auth and admin-shell access (**US1**)
2. Add registry upload and commit (**US2**)
3. Tighten validation and normalization (**US4**)
4. Add role management (**US7**)
5. Layer in review, rules, audit history, and exports (**US3**, **US5**,
   **US6**, **US8**, **US9**)

### Parallel Team Strategy

1. One developer handles backend foundation and migrations.
2. One developer handles admin-web shell and shared client infrastructure.
3. After foundation:
   - Developer A: auth, role management, and audit history
   - Developer B: registry upload, validation, and review
   - Developer C: jurisdiction rules and exports

---

## Notes

- `[P]` tasks operate on different files and can be staffed concurrently.
- `[US#]` labels trace each task directly to a user story in `spec.md`.
- User-facing workflow tasks should continue to use `UC_Scenarios/UC-XX.md`
  and `AT/AT-XX.md` as canonical flow context.
- `password reset` remains an external auth-managed flow in this batch, so
  tasks cover the entry point and return-to-login behavior only.
