# Tasks: ALPR System Workflows (UC-01 to UC-26)

**Note**: This consolidated task artifact preserves the authored task content from the three workflow ranges while applying global task-ID and user-story renumbering across the merged workflow set.

## Part I - Admin Portal Workflows (UC-01 to UC-09)


**Input**: Design documents from `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`,
`contracts/admin-portal-api.openapi.yaml`, `quickstart.md`

**Tests**: Tests are required for every user story in this batch. Each story
includes backend contract and integration coverage plus admin-web unit or
browser coverage needed to prove the story independently.

**Organization**: Tasks are grouped by user story so each workflow can be
implemented, validated, and handed off independently.

### Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete
  tasks)
- **[Story]**: User story label (`[US1]` ... `[US9]`) for story-phase tasks
- Every task includes an exact file path

### Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the backend and admin-web workspace structure and baseline
tooling required by the implementation plan.

- [ ] T001 Create the backend Python project skeleton and dependency manifest in `backend/pyproject.toml`
- [ ] T002 [P] Create the admin web workspace manifest and scripts in `admin-web/package.json`
- [ ] T003 [P] Create shared environment templates for backend and admin web in `backend/.env.example` and `admin-web/.env.example`
- [ ] T004 [P] Configure backend linting, typing, and test settings in `backend/ruff.toml`, `backend/mypy.ini`, and `backend/pytest.ini`
- [ ] T005 [P] Configure admin-web TypeScript, Vite, Vitest, and Playwright in `admin-web/tsconfig.json`, `admin-web/vite.config.ts`, `admin-web/vitest.config.ts`, and `admin-web/playwright.config.ts`
- [ ] T006 Create local developer infrastructure and README notes in `docker-compose.yml` and `README.md`

---

### Phase 2: Foundational (Blocking Prerequisites)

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

### Phase 3: User Story 1 - Admin Authenticates to the Portal (Priority: P1) 🎯 MVP

**Goal**: Deliver secure admin login, admin-only gating, non-admin redirect
handling, and the external password-reset entry point.

**Independent Test**: A valid admin can sign in and reach the admin landing
page; invalid, disabled, and non-admin users are blocked with the expected
feedback and redirects.

#### Tests for User Story 1

- [X] T017 [P] [US1] Add contract tests for `POST /auth/login` in `backend/tests/contract/test_auth_login.py`
- [X] T018 [P] [US1] Add backend integration tests for session creation, non-admin denial, and suspicious-threshold audit behavior in `backend/tests/integration/test_auth_login_flow.py`
- [X] T019 [P] [US1] Add admin-web unit tests for the login form and password-reset entry point in `admin-web/tests/unit/login-page.test.tsx`
- [X] T020 [P] [US1] Add Playwright coverage for admin login, non-admin redirect, and reset-link navigation in `admin-web/tests/e2e/auth-login.spec.ts`

#### Implementation for User Story 1

- [X] T021 [P] [US1] Create the `UserAccount` and `AuthSession` models in `backend/src/models/user_account.py` and `backend/src/models/auth_session.py`
- [X] T022 [P] [US1] Create auth request and response schemas from the contract in `backend/src/api/schemas/auth.py`
- [X] T023 [US1] Implement the external-auth adapter and admin session policy in `backend/src/services/auth_service.py`
- [X] T024 [US1] Implement the login route and session cookie handling in `backend/src/api/routes/auth.py`
- [X] T025 [US1] Implement the login page, reset-link handling, and non-admin redirect UX in `admin-web/src/pages/LoginPage.tsx` and `admin-web/src/routes/ProtectedRoute.tsx`
- [X] T026 [US1] Implement the admin landing page and authenticated shell navigation in `admin-web/src/pages/AdminDashboardPage.tsx` and `admin-web/src/components/AdminShell.tsx`

**Checkpoint**: User Story 1 is independently functional and can serve as the
MVP entry point.

---

### Phase 4: User Story 2 - Admin Uploads and Updates the Authorized Plate Registry (Priority: P1)

**Goal**: Deliver jurisdiction-scoped registry upload, review, commit, cancel,
unknown-status recovery, and version creation for CSV/XLSX imports.

**Independent Test**: Admin uploads replace and merge files, reviews accepted
and rejected rows, commits or cancels, and sees correct versioning and recovery
behavior.

#### Tests for User Story 2

- [X] T027 [P] [US2] Add contract tests for registry upload, review, and commit endpoints in `backend/tests/contract/test_registry_upload_contract.py`
- [X] T028 [P] [US2] Add backend integration tests for replace, merge, cancel, commit failure, and unknown-status recovery in `backend/tests/integration/test_registry_upload_flow.py`
- [X] T029 [P] [US2] Add admin-web unit tests for upload form state, review summary decisions, and unknown-status messaging in `admin-web/tests/unit/registry-upload-page.test.tsx`
- [X] T030 [P] [US2] Add Playwright coverage for upload review, commit accepted rows, cancel, and failed upload recovery in `admin-web/tests/e2e/registry-upload.spec.ts`

#### Implementation for User Story 2

- [X] T031 [P] [US2] Create the `Jurisdiction`, `RegistryUpload`, `RegistryVersion`, `AuthorizedPlateRecord`, and `RegistryUploadRowResult` models in `backend/src/models/jurisdiction.py`, `backend/src/models/registry_upload.py`, `backend/src/models/registry_version.py`, `backend/src/models/authorized_plate_record.py`, and `backend/src/models/registry_upload_row_result.py`
- [X] T032 [P] [US2] Create registry upload and commit schemas from the contract in `backend/src/api/schemas/registry_upload.py`
- [X] T033 [P] [US2] Implement repository helpers for jurisdiction-scoped registry uploads, row-review persistence, authorized-plate writes, and version activation in `backend/src/repositories/registry_repository.py`
- [X] T034 [US2] Implement upload parsing, review-state persistence, canonical normalization, metadata validation, commit, cancel, and version creation in `backend/src/services/registry_upload_service.py`
- [X] T035 [US2] Implement registry upload and commit routes in `backend/src/api/routes/registry_uploads.py`
- [X] T036 [US2] Implement the registry upload page, review summary page, and commit/cancel actions in `admin-web/src/pages/RegistryUploadPage.tsx` and `admin-web/src/pages/RegistryUploadReviewPage.tsx`

**Checkpoint**: Registry upload and update workflows are independently usable,
including safe recovery from failure or unknown commit state.

---

### Phase 5: User Story 4 - Uploaded Plate Data Is Validated and Normalized (Priority: P1)

**Goal**: Apply canonical normalization, row-level validation, row rejection,
and review-time normalization visibility consistently across uploads.

**Independent Test**: A mixed-format file produces canonical accepted rows,
stable row-level rejection reasons, and before/after normalization values for
changed accepted rows.

#### Tests for User Story 4

- [ ] T037 [P] [US4] Add backend contract tests for normalization and row-result payload shape in `backend/tests/contract/test_registry_validation_contract.py`
- [ ] T038 [P] [US4] Add backend integration tests for normalization, invalid metadata rejection, and duplicate resolution in `backend/tests/integration/test_registry_validation_and_normalization.py`
- [ ] T039 [P] [US4] Add admin-web unit tests for row-result rendering, before-or-after normalization display, and rejection messaging in `admin-web/tests/unit/registry-review-summary.test.tsx`
- [ ] T040 [P] [US4] Add Playwright coverage for mixed-validity upload review and normalization outcomes in `admin-web/tests/e2e/registry-normalization.spec.ts`

#### Implementation for User Story 4

- [ ] T041 [P] [US4] Extract reusable normalization policy helpers from upload processing into `backend/src/services/plate_normalization_service.py`
- [ ] T042 [P] [US4] Add explicit alias-mapping and token-vocabulary validation helpers in `backend/src/lib/upload_aliases.py` and `backend/src/lib/format_rule_tokens.py`
- [ ] T043 [US4] Refine upload processing to use the shared normalization services, enforce before-or-after reporting, and harden invalid-metadata rejection behavior in `backend/src/services/registry_upload_service.py`
- [ ] T044 [US4] Implement frontend review components for accepted and rejected row results in `admin-web/src/components/registry/UploadRowResultTable.tsx`
- [ ] T045 [US4] Implement shared admin-web normalization formatting helpers in `admin-web/src/lib/plateFormatting.ts`

**Checkpoint**: Upload validation and normalization can be demonstrated
independently from the rest of the rule-management stories.

---

### Phase 6: User Story 7 - Admin Manages User Roles (Priority: P1)

**Goal**: Deliver role listing and role-change management for existing users,
including self-change blocking, last-admin protection, next-login enforcement,
and success auditing.

**Independent Test**: Admin changes another user’s role, sees confirmation that
it applies on next login, and cannot perform invalid or self-role changes.

#### Tests for User Story 7

- [ ] T046 [P] [US7] Add contract tests for user listing and role-change endpoints in `backend/tests/contract/test_user_role_management_contract.py`
- [ ] T047 [P] [US7] Add backend integration tests for self-change blocking, last-admin protection, and next-login application in `backend/tests/integration/test_user_role_management.py`
- [ ] T048 [P] [US7] Add admin-web unit tests for the user-management table and role-change confirmation UX in `admin-web/tests/unit/user-management-page.test.tsx`
- [ ] T049 [P] [US7] Add Playwright coverage for successful and blocked role changes in `admin-web/tests/e2e/user-role-management.spec.ts`

#### Implementation for User Story 7

- [ ] T050 [P] [US7] Create user-management schemas and result payloads in `backend/src/api/schemas/users.py`
- [ ] T051 [P] [US7] Implement user listing and role-change repository logic in `backend/src/repositories/user_repository.py`
- [ ] T052 [US7] Implement role-change validation and audit behavior in `backend/src/services/user_role_service.py`
- [ ] T053 [US7] Implement the user listing and role-change routes in `backend/src/api/routes/users.py`
- [ ] T054 [US7] Implement the user-management page and role-change dialog in `admin-web/src/pages/UserManagementPage.tsx` and `admin-web/src/components/users/RoleChangeDialog.tsx`

**Checkpoint**: Role management is independently functional and preserves the
admin security boundary.

---

### Phase 7: User Story 3 - Admin Reviews Registry and Enforcement Records (Priority: P2)

**Goal**: Deliver list and detail views for registry and enforcement records
with filtering, sorting, pagination, retry, safe empty states, and redaction.

**Independent Test**: Admin loads both datasets, filters and sorts them,
handles pagination and retry states, and opens permitted details with correct
redactions.

#### Tests for User Story 3

- [X] T055 [P] [US3] Add contract tests for registry and enforcement record list and detail endpoints in `backend/tests/contract/test_record_review_contract.py`
- [X] T056 [P] [US3] Add backend integration tests for filtering, pagination, not-found fallback, and detail-view auditing in `backend/tests/integration/test_record_review_flow.py`
- [X] T057 [P] [US3] Add admin-web unit tests for list filters, retry states, and record detail panels in `admin-web/tests/unit/record-review-pages.test.tsx`
- [X] T058 [P] [US3] Add Playwright coverage for registry and enforcement review flows in `admin-web/tests/e2e/record-review.spec.ts`

#### Implementation for User Story 3

- [X] T059 [P] [US3] Create the `EnforcementRecord` model and list/detail query schemas in `backend/src/models/enforcement_record.py` and `backend/src/api/schemas/records.py`
- [X] T060 [P] [US3] Implement registry and enforcement query repositories with pagination and sorting in `backend/src/repositories/record_repository.py`
- [X] T061 [US3] Implement record review and redaction policy services in `backend/src/services/record_review_service.py`
- [X] T062 [US3] Implement registry and enforcement record routes in `backend/src/api/routes/records.py`
- [X] T063 [US3] Implement registry and enforcement list/detail pages in `admin-web/src/pages/RegistryRecordsPage.tsx`, `admin-web/src/pages/EnforcementRecordsPage.tsx`, and `admin-web/src/components/records/RecordDetailDrawer.tsx`

**Checkpoint**: Registry and enforcement review is independently demonstrable
without enabling the rule-editing workflows.

---

### Phase 8: User Story 5 - Admin Configures Jurisdiction Character Constraints (Priority: P2)

**Goal**: Deliver jurisdiction-specific allowed-character and forbidden
substitution editing with conflict blocking, versioning, auditing, and pending
sync status.

**Independent Test**: Admin edits a jurisdiction’s character constraints,
saves valid changes, and sees invalid or conflicting changes blocked while the
prior active set remains intact.

#### Tests for User Story 5

- [ ] T064 [P] [US5] Add contract tests for jurisdiction constraint get and save endpoints in `backend/tests/contract/test_constraint_rules_contract.py`
- [ ] T065 [P] [US5] Add backend integration tests for conflict validation, unsupported characters, and pending-sync saves in `backend/tests/integration/test_constraint_rules_flow.py`
- [ ] T066 [P] [US5] Add admin-web unit tests for constraint form validation and pending-sync status rendering in `admin-web/tests/unit/jurisdiction-constraints-page.test.tsx`
- [ ] T067 [P] [US5] Add Playwright coverage for editing and blocking invalid constraint changes in `admin-web/tests/e2e/jurisdiction-constraints.spec.ts`

#### Implementation for User Story 5

- [ ] T068 [P] [US5] Create the `JurisdictionConstraintSet` model and schemas in `backend/src/models/jurisdiction_constraint_set.py` and `backend/src/api/schemas/constraint_rules.py`
- [ ] T069 [P] [US5] Implement constraint-set persistence and version lookup in `backend/src/repositories/constraint_repository.py`
- [ ] T070 [US5] Implement constraint validation, symmetric substitution handling, and pending-sync saves in `backend/src/services/constraint_rule_service.py`
- [ ] T071 [US5] Implement jurisdiction constraint routes in `backend/src/api/routes/jurisdiction_constraints.py`
- [ ] T072 [US5] Implement the jurisdiction character constraints page and substitution-group editor in `admin-web/src/pages/JurisdictionConstraintsPage.tsx` and `admin-web/src/components/rules/SubstitutionGroupEditor.tsx`

**Checkpoint**: Character-constraint management is independently testable and
preserves prior active configuration on failure.

---

### Phase 9: User Story 6 - Admin Defines Jurisdiction Format and Length Rules (Priority: P2)

**Goal**: Deliver structured token-pattern and length-rule editing with
cross-rule conflict checks, versioning, auditing, and pending sync behavior.

**Independent Test**: Admin defines valid patterns and length ranges, saves the
rule set, and sees invalid syntax or cross-rule conflicts blocked without
changing the active rules.

#### Tests for User Story 6

- [ ] T073 [P] [US6] Add contract tests for jurisdiction format-rule get and save endpoints in `backend/tests/contract/test_format_rules_contract.py`
- [ ] T074 [P] [US6] Add backend integration tests for token-pattern validation, normalized-form checks, and conflict blocking in `backend/tests/integration/test_format_rules_flow.py`
- [ ] T075 [P] [US6] Add admin-web unit tests for format-rule editing and validation feedback in `admin-web/tests/unit/jurisdiction-format-rules-page.test.tsx`
- [ ] T076 [P] [US6] Add Playwright coverage for saving valid rules and rejecting conflicting rule edits in `admin-web/tests/e2e/jurisdiction-format-rules.spec.ts`

#### Implementation for User Story 6

- [ ] T077 [P] [US6] Create the `JurisdictionFormatRuleSet` model and schemas in `backend/src/models/jurisdiction_format_rule_set.py` and `backend/src/api/schemas/format_rules.py`
- [ ] T078 [P] [US6] Implement format-rule persistence and active-version lookup in `backend/src/repositories/format_rule_repository.py`
- [ ] T079 [US6] Implement structured token parsing, normalized-form validation, and conflict enforcement in `backend/src/services/format_rule_service.py`
- [ ] T080 [US6] Implement jurisdiction format-rule routes in `backend/src/api/routes/jurisdiction_format_rules.py`
- [ ] T081 [US6] Implement the jurisdiction format rules page and token-pattern editor in `admin-web/src/pages/JurisdictionFormatRulesPage.tsx` and `admin-web/src/components/rules/FormatPatternEditor.tsx`

**Checkpoint**: Format and length rule management is independently functional
and consistent with the validated normalization policy.

---

### Phase 10: User Story 8 - Admin Reviews Audit Logs and Version History (Priority: P2)

**Goal**: Deliver audit-log and registry-version history review with filtering,
detail access auditing, structured change summaries, redaction, and retry-safe
history UX.

**Independent Test**: Admin filters audit and version history, opens details,
sees before-or-after or structured summaries, and handles invalid filters,
redactions, and failed queries safely.

#### Tests for User Story 8

- [ ] T082 [P] [US8] Add contract tests for audit-log and registry-version list and detail endpoints in `backend/tests/contract/test_audit_history_contract.py`
- [ ] T083 [P] [US8] Add backend integration tests for history filtering, detail-view auditing, redaction, and retry behavior in `backend/tests/integration/test_audit_history_flow.py`
- [ ] T084 [P] [US8] Add admin-web unit tests for audit and version history filters, detail summaries, and invalid-filter behavior in `admin-web/tests/unit/audit-history-pages.test.tsx`
- [ ] T085 [P] [US8] Add Playwright coverage for audit-log and version-history review in `admin-web/tests/e2e/audit-history.spec.ts`

#### Implementation for User Story 8

- [ ] T086 [P] [US8] Create the `AuditLogEntry` schemas and registry-version detail schemas in `backend/src/api/schemas/audit_history.py`
- [ ] T087 [P] [US8] Implement audit-log and version-history query repositories in `backend/src/repositories/audit_repository.py`
- [ ] T088 [US8] Implement history filtering, detail redaction, and view-access auditing in `backend/src/services/audit_history_service.py`
- [ ] T089 [US8] Implement audit-log and registry-version routes in `backend/src/api/routes/audit_history.py`
- [ ] T090 [US8] Implement the audit-log page, registry-version page, and detail drawers in `admin-web/src/pages/AuditLogPage.tsx`, `admin-web/src/pages/RegistryVersionHistoryPage.tsx`, and `admin-web/src/components/audit/HistoryDetailDrawer.tsx`

**Checkpoint**: Audit and version review is independently usable and traceable.

---

### Phase 11: User Story 9 - Admin Exports Events and Violations (Priority: P3)

**Goal**: Deliver filtered CSV/XLSX exports, queued large-export processing,
secure download, 24-hour retention, and redacted export columns.

**Independent Test**: Admin exports events, violations, or both; receives the
expected queued or ready behavior; downloads the file securely; and sees empty,
failed, and redacted export cases handled safely.

#### Tests for User Story 9

- [ ] T091 [P] [US9] Add contract tests for export creation, status, listing, and download endpoints in `backend/tests/contract/test_exports_contract.py`
- [ ] T092 [P] [US9] Add backend integration tests for empty exports, queued jobs, redacted columns, expiry, and secure download behavior in `backend/tests/integration/test_export_flow.py`
- [ ] T093 [P] [US9] Add admin-web unit tests for export request controls, queued status, and retry messaging in `admin-web/tests/unit/export-page.test.tsx`
- [ ] T094 [P] [US9] Add Playwright coverage for export request, queued processing, ready download, and empty-result warning in `admin-web/tests/e2e/export-workflow.spec.ts`

#### Implementation for User Story 9

- [ ] T095 [P] [US9] Create the `ExportJob` model and export schemas in `backend/src/models/export_job.py` and `backend/src/api/schemas/exports.py`
- [ ] T096 [P] [US9] Implement export-job persistence and retention queries in `backend/src/repositories/export_repository.py`
- [ ] T097 [US9] Implement export generation, queue orchestration, redaction, and signed-download handling in `backend/src/services/export_service.py`
- [ ] T098 [US9] Implement export routes in `backend/src/api/routes/exports.py`
- [ ] T099 [US9] Implement the export request page, export status list, and secure-download UI in `admin-web/src/pages/ExportsPage.tsx` and `admin-web/src/components/exports/ExportStatusTable.tsx`

**Checkpoint**: Export workflows are independently functional on top of the
already-available review and audit data.

---

### Phase 12: Polish & Cross-Cutting Concerns

**Purpose**: Harden the batch across stories, align docs, and validate the
release-ready workflows.

- [ ] T100 [P] Add shared backend observability, structured logging fields, and alert hooks in `backend/src/lib/observability.py`
- [ ] T101 [P] Add shared admin-web loading, empty, retry, and redaction UI primitives in `admin-web/src/components/ux/AsyncState.tsx`
- [ ] T102 Review canonical workflow sources in `Automated-License-Plate-Recognition/UC_Scenarios/UC-01.md` through `Automated-License-Plate-Recognition/UC_Scenarios/UC-09.md` and `Automated-License-Plate-Recognition/AT/AT-01.md` through `Automated-License-Plate-Recognition/AT/AT-09.md` against the implemented batch behavior
- [ ] T103 Update operator-handoff and implementation notes in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/quickstart.md`, `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/specification-validation.md`, and `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/plan-validation.md`
- [ ] T104 Run the end-to-end validation checklist and record final execution notes in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/tasks.md`
- [ ] T105 Add backend performance validation for login latency and suspicious-threshold alert triggering in `backend/tests/integration/test_auth_performance.py`
- [ ] T106 Add backend performance validation for registry, enforcement, audit, and version-history query latency budgets in `backend/tests/integration/test_record_query_performance.py`
- [ ] T107 Add backend performance validation for 10,000-row upload review readiness in `backend/tests/integration/test_registry_upload_performance.py`
- [ ] T108 Add backend integration coverage for cancelled or failed role changes preserving prior active role state in `backend/tests/integration/test_user_role_management.py`
- [ ] T109 Add backend integration coverage for constraint and format-rule cancel or failed-save preservation in `backend/tests/integration/test_constraint_rules_flow.py` and `backend/tests/integration/test_format_rules_flow.py`
- [ ] T110 Capture release screenshots for login, upload review, records, rules, audit history, and exports in `docs/screenshots/001-026-alpr-system/`
- [ ] T111 Review and update user-facing copy notes for admin workflows in `admin-web/src/` and record approved wording changes in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/plan-validation.md`

---

### Dependencies & Execution Order

#### Phase Dependencies

- **Phase 1: Setup** has no dependencies and starts immediately.
- **Phase 2: Foundational** depends on Phase 1 and blocks all story work.
- **Phases 3-6 (P1 stories)** depend on Phase 2 and should be completed before
  lower-priority stories for MVP delivery.
- **Phases 7-10 (P2 stories)** depend on Phase 2 and the shared domain entities
  created earlier, but each remains independently testable.
- **Phase 11 (P3 story)** depends on review and audit data surfaces from prior
  phases.
- **Phase 12: Polish** depends on all desired user stories being complete.

#### User Story Dependencies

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

#### Within Each User Story

- Contract, integration, unit, and browser tests are written before the main
  implementation tasks for that story.
- Models and schemas come before repositories and services.
- Services come before routes and UI wiring.
- UI pages and story-level verification complete the phase.

#### Parallel Opportunities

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

### Parallel Example: User Story 2

```bash
## Backend contract and integration coverage
Task: "Add contract tests for registry upload, review, and commit endpoints in backend/tests/contract/test_registry_upload_contract.py"
Task: "Add backend integration tests for replace, merge, cancel, commit failure, and unknown-status recovery in backend/tests/integration/test_registry_upload_flow.py"

## UI and schema work in parallel
Task: "Create registry upload and commit schemas from the contract in backend/src/api/schemas/registry_upload.py"
Task: "Implement the registry upload page, review summary page, and commit/cancel actions in admin-web/src/pages/RegistryUploadPage.tsx and admin-web/src/pages/RegistryUploadReviewPage.tsx"
```

---

### Parallel Example: User Story 8

```bash
## History view tests in parallel
Task: "Add contract tests for audit-log and registry-version list and detail endpoints in backend/tests/contract/test_audit_history_contract.py"
Task: "Add admin-web unit tests for audit and version history filters, detail summaries, and invalid-filter behavior in admin-web/tests/unit/audit-history-pages.test.tsx"

## Backend and UI details in parallel
Task: "Implement audit-log and version-history query repositories in backend/src/repositories/audit_repository.py"
Task: "Implement the audit-log page, registry-version page, and detail drawers in admin-web/src/pages/AuditLogPage.tsx, admin-web/src/pages/RegistryVersionHistoryPage.tsx, and admin-web/src/components/audit/HistoryDetailDrawer.tsx"
```

---

### Implementation Strategy

#### MVP First

1. Complete **Phase 1: Setup**
2. Complete **Phase 2: Foundational**
3. Complete **Phase 3: User Story 1**
4. Complete **Phase 4: User Story 2**
5. Complete **Phase 5: User Story 4**
6. Complete **Phase 6: User Story 7**
7. Validate the batch as the P1 admin MVP before continuing

#### Incremental Delivery

1. Deliver auth and admin-shell access (**US1**)
2. Add registry upload and commit (**US2**)
3. Tighten validation and normalization (**US4**)
4. Add role management (**US7**)
5. Layer in review, rules, audit history, and exports (**US3**, **US5**,
   **US6**, **US8**, **US9**)

#### Parallel Team Strategy

1. One developer handles backend foundation and migrations.
2. One developer handles admin-web shell and shared client infrastructure.
3. After foundation:
   - Developer A: auth, role management, and audit history
   - Developer B: registry upload, validation, and review
   - Developer C: jurisdiction rules and exports

---

### Notes

- `[P]` tasks operate on different files and can be staffed concurrently.
- `[US#]` labels trace each task directly to a user story in `spec.md`.
- User-facing workflow tasks should continue to use `Automated-License-Plate-Recognition/UC_Scenarios/UC-XX.md`
  and `Automated-License-Plate-Recognition/AT/AT-XX.md` as canonical flow context.
- `password reset` remains an external auth-managed flow in this batch, so
  tasks cover the entry point and return-to-login behavior only.

## Part II - Operator Workflows (UC-10 to UC-17)


**Input**: Design documents from `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/`

**Tests**: Required by this feature scope (`AT-10..AT-17` conformance and constitution testing rigor).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

### Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize Android operator app skeleton and shared backend sync scaffolding.

- [ ] T112 Create mobile app module structure in `Automated-License-Plate-Recognition/ALPR/mobile-app/`
- [ ] T113 Initialize Android project configuration (Android 10+ target, Kotlin toolchain) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/build.gradle.kts`
- [ ] T114 [P] Configure Android permissions and foreground camera service manifest entries in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/AndroidManifest.xml`
- [ ] T115 [P] Add mobile dependency versions (CameraX, Room, WorkManager, ML runtime) in `Automated-License-Plate-Recognition/ALPR/mobile-app/gradle/libs.versions.toml`
- [ ] T116 Create backend API client config for sync endpoints in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/sync/ApiClient.kt`
- [ ] T117 [P] Add test fixture directories for perception/regression evidence in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/resources/fixtures/`

---

### Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build core domain models, persistence, session state, and sync/matching foundations required by all stories.

**⚠️ CRITICAL**: No user story implementation begins until this phase is complete.

- [ ] T118 Implement shared domain entities (`OperatorSession`, `ScanSession`, `StabilizedPlateRead`, `MatchDecision`) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/domain/`
- [ ] T119 [P] Implement Room schema for snapshots, events, sync transactions, and queue metadata in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/data/local/AlprDatabase.kt`
- [ ] T120 [P] Implement repositories for registry/constraints snapshots and version-hash pairing in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/data/repo/SnapshotRepository.kt`
- [ ] T121 Implement scan session state machine (`starting|active|paused|stopped|failed`) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/session/ScanSessionManager.kt`
- [ ] T122 [P] Implement sync transaction model and status taxonomy (`success|failed_offline|failed_backend|failed_partial`) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/sync/SyncTransactionManager.kt`
- [ ] T123 [P] Implement durable queued upload worker with bounded backoff in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/upload/DeferredUploadWorker.kt`
- [ ] T124 Implement structured audit/event logging for decision-critical operations in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/logging/AuditLogger.kt`
- [ ] T125 Create shared conformance mapping document from FR/NFR/SC to UC/AT IDs in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/traceability-map.md`

**Checkpoint**: Foundation complete; user stories can proceed.

---

### Phase 3: User Story 10 - US-10 Android App Access (Priority: P1) 🎯 MVP

**Goal**: Deliver Android installation/launch/auth access with explicit compatibility and permission gating.

**Independent Test**: Supported Android device reaches authenticated home screen; unsupported/permission/auth failures are blocked with explicit state.

#### Tests for User Story 10

- [ ] T126 [P] [US10] Add unit tests for platform compatibility policy in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/access/PlatformPolicyTest.kt`
- [ ] T127 [P] [US10] Add instrumentation test for permission-denied startup behavior in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/access/PermissionGateTest.kt`
- [ ] T128 [P] [US10] Add instrumentation test for authentication-gated home entry in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/access/AuthEntryTest.kt`

#### Implementation for User Story 10

- [ ] T129 [US10] Implement approved distribution/installation channel checks in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/access/InstallPolicyManager.kt`
- [ ] T130 [US10] Implement supported-device evaluator (Android 10+, camera autofocus, RAM threshold) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/access/DeviceCompatibilityService.kt`
- [ ] T131 [US10] Implement runtime camera permission gate and authentication network-prerequisite validation for enforcement entry in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/access/PermissionGate.kt`
- [ ] T132 [US10] Implement auth-before-home flow and failure-state mapping in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/access/AuthAccessController.kt`
- [ ] T133 [US10] Implement startup failure state UI for incompatible/permission/auth/network cases in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/access/AccessStatusScreen.kt`
- [ ] T134 [US10] Update UC-10 validation steps and FR-to-AT traceability evidence in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/quickstart.md` and `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/traceability-map.md`

**Checkpoint**: US10 independently testable and MVP-demo ready.

---

### Phase 4: User Story 11 - US-11 to US-13 Session Start + Continuous Automatic Recognition (Priority: P1)

**Goal**: Deliver single-tap start with prerequisite gates and continuous hands-free detection/recognition in foreground scanning.

**Independent Test**: One-tap start enters active scan state; foreground walking processes frames continuously without manual capture; no-plate and detection failures follow defined continuation behavior.

#### Tests for User Story 11

- [ ] T135 [P] [US11] Add integration test for idempotent single-tap start behavior in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/SingleTapStartTest.kt`
- [ ] T136 [P] [US11] Add integration test for foreground/background pause-resume transitions in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/ForegroundLifecycleTest.kt`
- [ ] T137 [P] [US11] Add perception fixture regression test for no-plate and detection-failure continuation in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/recognition/DetectionContinuationFixtureTest.kt`
- [ ] T138 [P] [US11] Add bounded retry-window test for recognition failure path (<=15 frames or <=1s) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/recognition/RetryWindowPolicyTest.kt`
- [ ] T139 [P] [US11] Add integration test for auto-pause with reposition/resume guidance under poor capture quality in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/CaptureQualityAutoPauseTest.kt`
- [ ] T140 [P] [US11] Add integration test for continuous scanning within 1.0-1.5 m/s walking pace envelope in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/WalkingPaceContinuityTest.kt`
- [ ] T141 [P] [US11] Add unit test for recognized-output acceptance policy (jurisdiction format + OCR confidence threshold) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/recognition/RecognizedPlateAcceptancePolicyTest.kt`
- [ ] T142 [P] [US11] Add fixture test for multi-plate deterministic prioritization order (tracking stability then nearest region) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/recognition/MultiPlatePrioritizationOrderTest.kt`

#### Implementation for User Story 11

- [ ] T143 [US11] Implement startup prerequisite gate (auth, permissions, required local data) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/session/StartPrerequisiteValidator.kt`
- [ ] T144 [US11] Implement idempotent start-session orchestration in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/session/StartSessionUseCase.kt`
- [ ] T145 [P] [US11] Implement continuous frame ingestion and processing loop for foreground mode in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/pipeline/ForegroundScanPipeline.kt`
- [ ] T146 [P] [US11] Implement detection-first OCR flow with multi-plate deterministic prioritization in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/recognition/LiveRecognitionService.kt`
- [ ] T147 [US11] Implement auto-pause/reposition/resume guidance for poor capture quality in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/scan/ScanQualityController.kt`
- [ ] T148 [US11] Implement active scanning UI indicators (scanning, camera feed, session state) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/scan/ActiveScanScreen.kt`
- [ ] T149 [US11] Update contract conformance notes for US-11..US-13 behaviors in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/contracts/mobile-scan-session-contract.md`
- [ ] T150 [P] [US11] Add startup latency instrumentation test for <=2.0s P95 target in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/StartupLatencyBudgetTest.kt`
- [ ] T151 [US11] Add reliability soak test for 100 consecutive single-tap starts with no duplicate sessions in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/session/SingleTapStartReliabilityTest.kt`
- [ ] T152 [US11] Implement repeated-permission-denial remediation routing in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/session/StartFailureRemediationController.kt`
- [ ] T153 [US11] Implement camera-resource-conflict explicit retry guidance flow in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/session/CameraConflictRecoveryHandler.kt`
- [ ] T154 [US11] Implement recognized-output acceptance policy evaluator (jurisdiction format + OCR confidence threshold) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/recognition/RecognizedPlateAcceptancePolicy.kt`

**Checkpoint**: US11 independently testable with US-11/12/13 criteria.

---

### Phase 5: User Story 12 - US-14 and US-15 Stabilization + Ambiguity Resolution (Priority: P1)

**Goal**: Deliver motion-stable final reads and deterministic ambiguity resolution using jurisdiction rules then confidence.

**Independent Test**: Stabilization only commits final outputs after consensus; ambiguous candidates resolve deterministically with unresolved and fallback policies correctly applied.

#### Tests for User Story 12

- [ ] T155 [P] [US12] Add stabilization consensus threshold unit test (10-15 frame, >=70%) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/stability/StabilizationPolicyTest.kt`
- [ ] T156 [P] [US12] Add fixture regression test for unstable-read discard behavior in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/stability/UnstableDiscardFixtureTest.kt`
- [ ] T157 [P] [US12] Add unit test for ambiguity resolution precedence (rules before confidence) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/ambiguity/ResolutionPrecedenceTest.kt`
- [ ] T158 [P] [US12] Add unit test for deterministic tie-break order in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/ambiguity/TieBreakPolicyTest.kt`
- [ ] T159 [P] [US12] Add integration test to verify unstable interim reads are never published to operator-visible decision stream in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/stability/InterimOutputSuppressionTest.kt`
- [ ] T160 [P] [US12] Add determinism regression test for repeated equivalent ambiguity inputs producing identical outputs in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/ambiguity/DeterministicRepeatabilityTest.kt`
- [ ] T161 [P] [US12] Add unit test for confidence-only fallback reduced-trust labeling when constraints are unavailable in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/ambiguity/ReducedTrustFallbackPolicyTest.kt`

#### Implementation for User Story 12

- [ ] T162 [US12] Implement stabilization window and consensus aggregator in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/stability/StabilizationEngine.kt`
- [ ] T163 [US12] Implement final-output gate to suppress unstable interim candidates from operator-visible decision channels in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/stability/FinalOutputGate.kt`
- [ ] T164 [P] [US12] Implement jurisdiction-rules candidate filter in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ambiguity/JurisdictionConstraintFilter.kt`
- [ ] T165 [P] [US12] Implement confidence ranking and deterministic tie-break pipeline in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ambiguity/CandidateSelectionEngine.kt`
- [ ] T166 [US12] Implement reduced-trust labeling for confidence-only fallback and unresolved outcomes in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ambiguity/ResolutionStatusPublisher.kt`
- [ ] T167 [US12] Update conformance notes for US-14/US-15 in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/traceability-map.md`

**Checkpoint**: US12 independently testable with stable read and ambiguity behavior.

---

### Phase 6: User Story 13 - US-16 and US-17 Offline Matching + Cloud Sync Consistency (Priority: P1)

**Goal**: Deliver robust offline decision continuity and atomic, consistent sync behavior for registry + constraints.

**Independent Test**: Offline matching works with local snapshots, missing snapshots produce cannot-determine, queued events survive restart, and sync never activates partial/mixed-version data.

#### Tests for User Story 13

- [ ] T168 [P] [US13] Add integration test for offline decision continuity with local snapshots in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/offline/OfflineDecisionFlowTest.kt`
- [ ] T169 [P] [US13] Add integration test for cannot-determine behavior when registry missing in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/offline/MissingRegistryPolicyTest.kt`
- [ ] T170 [P] [US13] Add integration test for queue persistence across app restart in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/upload/QueueDurabilityTest.kt`
- [ ] T171 [P] [US13] Add contract test for atomic full-sync apply and partial-sync rejection in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/sync/AtomicSyncApplyContractTest.kt`
- [ ] T172 [P] [US13] Add retry/backoff behavior test for repeated sync failures in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/sync/SyncRetryPolicyTest.kt`
- [ ] T173 [P] [US13] Add integration test for stale snapshot freshness policy outcomes (`reduced_trust` vs `cannot_determine`) using sync metadata thresholds in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/offline/SnapshotFreshnessPolicyTest.kt`
- [ ] T174 [P] [US13] Add performance instrumentation test to validate on-device decision latency <=500 ms P95 with valid local snapshots in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/perf/LocalDecisionLatencyBudgetTest.kt`
- [ ] T175 [P] [US13] Add integration test for sync trigger contract (app launch and manual action both initiate sync transaction) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/sync/SyncTriggerContractTest.kt`
- [ ] T176 [P] [US13] Add contract test for sync status taxonomy mapping (`failed_offline|failed_backend|failed_partial`) with no local snapshot mutation on non-success in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/sync/SyncStatusNoMutationContractTest.kt`

#### Implementation for User Story 13

- [ ] T177 [US13] Implement on-device matching service using active local snapshot pair in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/matching/OnDeviceMatchingService.kt`
- [ ] T178 [US13] Implement missing/stale snapshot policy (`cannot_determine` or reduced-trust) driven by sync-metadata freshness thresholds in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/matching/SnapshotAvailabilityPolicy.kt`
- [ ] T179 [P] [US13] Implement queue-capacity retention policy for decision-critical events in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/upload/QueueCapacityPolicy.kt`
- [ ] T180 [P] [US13] Implement launch-triggered and manual-triggered sync orchestration in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/sync/SyncOrchestrator.kt`
- [ ] T181 [US13] Implement version/hash compatibility validation gate before local snapshot activation in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/sync/SnapshotCompatibilityValidator.kt`
- [ ] T182 [US13] Implement sync status state machine (`success|failed_offline|failed_backend|failed_partial`) in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/sync/SyncStatusManager.kt`
- [ ] T183 [US13] Update cloud sync contract conformance evidence in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/contracts/cloud-sync-contract.md`

**Checkpoint**: US13 independently testable with offline + sync consistency behavior.

---

### Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final consistency, performance, validation, and documentation updates across all stories.

- [ ] T184 [P] Run full AT conformance trace audit and update mapping in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/traceability-map.md`
- [ ] T185 [P] Consolidate perception fixture evaluation report with thresholds in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/evaluation-report.md`
- [ ] T186 Tune startup and local-match latency budgets against NFR targets in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/perf/PerformanceTuningNotes.md`
- [ ] T187 [P] Review and update impacted UC/AT references for consistency in `Automated-License-Plate-Recognition/UC_Scenarios/` and `Automated-License-Plate-Recognition/AT/`
- [ ] T188 Execute quickstart validation workflow and record outcomes in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/quickstart-validation.md`
- [ ] T189 [P] Final documentation consistency pass (`plan/spec/data-model/contracts/checklists`) in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/`

---

### Dependencies & Execution Order

#### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies.
- **Phase 2 (Foundational)**: Depends on Phase 1; blocks all user stories.
- **Phase 3 (US10)**: Depends on Phase 2.
- **Phase 4 (US11)**: Depends on Phase 2.
- **Phase 5 (US12)**: Depends on Phase 2 and shared recognition pipeline from US11.
- **Phase 6 (US13)**: Depends on Phase 2 and shared recognition/decision artifacts from US12.
- **Phase 7 (Polish)**: Depends on completion of all story phases.

#### User Story Dependencies

- **US10**: Independent after foundation.
- **US11**: Independent after foundation.
- **US12**: Depends on US11 recognition output structures but independently testable once integrated.
- **US13**: Depends on US12 stabilized/ambiguity outputs and foundational sync data structures.

#### Dependency Graph

- `US10 -> (independent deployment candidate)`
- `US11 -> US12 -> US13`
- `US10` and `US11` can begin in parallel after foundation.

---

### Parallel Execution Examples

#### User Story 10

```bash
Task: "T126 [US10] Platform policy tests"
Task: "T127 [US10] Permission gate instrumentation"
Task: "T128 [US10] Auth entry instrumentation"
```

#### User Story 11

```bash
Task: "T145 [US11] Foreground scan pipeline"
Task: "T146 [US11] Live recognition service"
Task: "T148 [US11] Active scan UI indicators"
```

#### User Story 12

```bash
Task: "T164 [US12] Jurisdiction constraint filter"
Task: "T165 [US12] Candidate selection engine"
Task: "T158 [US12] Deterministic tie-break test"
```

#### User Story 13

```bash
Task: "T179 [US13] Queue capacity policy"
Task: "T180 [US13] Sync orchestrator"
Task: "T172 [US13] Sync retry policy test"
```

---

### Implementation Strategy

#### MVP First

1. Complete Phase 1 and Phase 2.
2. Complete Phase 3 (US10 Android access).
3. Validate US10 independently against UC-10/AT-10 criteria.
4. Demo/deploy MVP access foundation.

#### Incremental Delivery

1. Add US11 (session start + continuous recognition) and validate AT-11..AT-13.
2. Add US12 (stabilization + ambiguity) and validate AT-14..AT-15.
3. Add US13 (offline matching + sync consistency) and validate AT-16..AT-17.
4. Complete Phase 7 cross-cutting validation.

#### Format Validation

- All tasks follow required checklist format: `- [ ] T### [P?] [US?] Description with absolute file path`.
- Setup/foundational/polish tasks have no story label.
- User story tasks include `[US10]`..`[US13]`.

## Part III - Local Enforcement and Compliance (UC-18 to UC-26)


**Input**: Design documents from `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Tests are required for every user story in this batch because the
plan and constitution require acceptance-driven validation across operator,
reviewer, and compliance flows.

**Organization**: Tasks are grouped by user story so each workflow can be
implemented, validated, and reviewed independently.

### Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete tasks)
- **[Story]**: User story label (`[US14]` ... `[US18]`) for story-phase tasks
- **[ID]**: Sequential task IDs use `T###`
- Every task includes an exact file path

### Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the planned mobile, backend, and web workspace skeleton
for this feature batch.

- [ ] T190 Create the Android operator project skeleton in `Automated-License-Plate-Recognition/ALPR/mobile-app/`
- [ ] T191 [P] Create the backend Python project manifest and package skeleton in `Automated-License-Plate-Recognition/ALPR/backend/pyproject.toml` and `Automated-License-Plate-Recognition/ALPR/backend/src/`
- [ ] T192 [P] Create the reviewer/admin web workspace manifest and app skeleton in `Automated-License-Plate-Recognition/ALPR/admin-web/package.json` and `Automated-License-Plate-Recognition/ALPR/admin-web/src/`
- [ ] T193 [P] Configure shared environment templates for mobile, backend, and web in `Automated-License-Plate-Recognition/ALPR/mobile-app/.env.example`, `Automated-License-Plate-Recognition/ALPR/backend/.env.example`, and `Automated-License-Plate-Recognition/ALPR/admin-web/.env.example`
- [ ] T194 [P] Configure Android, backend, and web test tooling in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/build.gradle.kts`, `Automated-License-Plate-Recognition/ALPR/backend/pytest.ini`, and `Automated-License-Plate-Recognition/ALPR/admin-web/playwright.config.ts`
- [ ] T195 Create local development and service wiring notes in `Automated-License-Plate-Recognition/ALPR/README.md`

---

### Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build the shared data, auth, storage, and contract foundations
required by all user stories.

**⚠️ CRITICAL**: No user story work should start until this phase is complete.

- [ ] T196 Create the backend application bootstrap and router registry in `Automated-License-Plate-Recognition/ALPR/backend/src/app.py`
- [ ] T197 [P] Create backend configuration, encryption, and storage wiring in `Automated-License-Plate-Recognition/ALPR/backend/src/lib/settings.py` and `Automated-License-Plate-Recognition/ALPR/backend/src/lib/object_storage.py`
- [ ] T198 [P] Create the backend persistence base and initial migration scaffold in `Automated-License-Plate-Recognition/ALPR/backend/src/lib/db.py` and `Automated-License-Plate-Recognition/ALPR/backend/alembic/versions/0001_local_enforcement_foundation.py`
- [ ] T199 [P] Create shared mobile domain models for recognized inputs, match decisions, and queued violations in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/domain/RecognizedPlateInput.kt`, `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/domain/MatchDecision.kt`, and `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/domain/PotentialViolationRecord.kt`
- [ ] T200 [P] Create shared mobile local storage for registry snapshots, evidence bundles, and upload queue state in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/data/local/AlprDatabase.kt`
- [ ] T201 [P] Create backend auth and reviewer-session primitives in `Automated-License-Plate-Recognition/ALPR/backend/src/models/reviewer_access_session.py` and `Automated-License-Plate-Recognition/ALPR/backend/src/services/auth_service.py`
- [ ] T202 Create shared audit and retention policy infrastructure in `Automated-License-Plate-Recognition/ALPR/backend/src/models/audit_entry.py`, `Automated-License-Plate-Recognition/ALPR/backend/src/models/retention_policy_rule.py`, and `Automated-License-Plate-Recognition/ALPR/backend/src/services/audit_service.py`
- [ ] T203 [P] Create the shared web app shell, authenticated route guard, and API client in `Automated-License-Plate-Recognition/ALPR/admin-web/src/main.tsx`, `Automated-License-Plate-Recognition/ALPR/admin-web/src/routes/index.tsx`, and `Automated-License-Plate-Recognition/ALPR/admin-web/src/services/apiClient.ts`

**Checkpoint**: Foundation complete; user stories can proceed in priority order.

---

### Phase 3: User Story 14 - Local Match and Operator Outcome (Priority: P1) 🎯 MVP

**Goal**: Deliver on-device canonical matching, authorized indication, stale or invalid snapshot safeguards, and unauthorized-only violation creation.

**Independent Test**: A recognized plate can be resolved to `authorized`,
`unauthorized`, or `unresolved` from local data alone, with no false
authorized indication and no violation creation from unresolved states.

#### Tests for User Story 14

- [ ] T204 [P] [US14] Add mobile unit tests for canonical normalization and local match outcomes in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/test/java/com/alpr/matching/CanonicalLocalMatchTest.kt`
- [ ] T205 [P] [US14] Add mobile integration tests for missing, corrupted, and stale snapshot handling in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/matching/SnapshotAvailabilityPolicyTest.kt`
- [ ] T206 [P] [US14] Add mobile UI tests for authorized indication and unresolved-status rendering in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/ui/AuthorizedIndicatorTest.kt`

#### Implementation for User Story 14

- [ ] T207 [P] [US14] Implement jurisdiction-aware normalization and local registry lookup in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/matching/LocalMatchingService.kt`
- [ ] T208 [P] [US14] Implement snapshot freshness and unresolved-state policy in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/matching/SnapshotAvailabilityPolicy.kt`
- [ ] T209 [US14] Implement authorized indication state publisher and operator-visible status rendering in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/scan/AuthorizedStatePresenter.kt` and `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/scan/ScanResultBanner.kt`
- [ ] T210 [US14] Implement unauthorized-only potential violation creation gate in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/enforcement/ViolationDecisionCoordinator.kt`

**Checkpoint**: User Story 14 is independently functional and can serve as the MVP increment.

---

### Phase 4: User Story 15 - Evidence Capture, Queueing, and Reviewer Access (Priority: P1)

**Goal**: Deliver violation evidence capture, incomplete-evidence flagging,
offline queueing with acknowledgement-only success, and reviewer access to
uploaded violations.

**Independent Test**: An unauthorized violation can be stored with complete or
incomplete evidence, queued and uploaded without false success, and later
retrieved by an authorized reviewer with the correct completeness state.

#### Tests for User Story 15

- [ ] T211 [P] [US15] Add mobile integration tests for evidence capture and incomplete-evidence flagging in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/evidence/ViolationEvidenceCaptureTest.kt`
- [ ] T212 [P] [US15] Add mobile integration tests for queued upload retry and acknowledgement-only success in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/upload/QueuedViolationUploadFlowTest.kt`
- [ ] T213 [P] [US15] Add backend contract tests for uploaded violation review payloads in `Automated-License-Plate-Recognition/ALPR/backend/tests/contract/test_reviewer_violation_access_contract.py`
- [ ] T214 [P] [US15] Add backend integration tests for reviewer authentication, authorization, empty-state, and incomplete-evidence display in `Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_reviewer_violation_access.py`
- [ ] T215 [P] [US15] Add web UI tests for reviewer list/detail states and incomplete-evidence rendering in `Automated-License-Plate-Recognition/ALPR/admin-web/tests/unit/reviewer-violations-page.test.tsx`
- [ ] T216 [P] [US15] Add web performance validation for reviewer list/detail retrieval against the 5-second p95 target in `Automated-License-Plate-Recognition/ALPR/admin-web/tests/e2e/reviewer-violations-performance.spec.ts`

#### Implementation for User Story 15

- [ ] T217 [P] [US15] Implement evidence capture and bundle persistence in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/evidence/ViolationEvidenceService.kt`
- [ ] T218 [P] [US15] Implement durable queue state transitions and upload acknowledgement handling in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/upload/ViolationUploadQueueManager.kt`
- [ ] T219 [P] [US15] Implement backend uploaded-violation and evidence models in `Automated-License-Plate-Recognition/ALPR/backend/src/models/uploaded_violation_record.py` and `Automated-License-Plate-Recognition/ALPR/backend/src/models/violation_evidence_bundle.py`
- [ ] T220 [P] [US15] Implement reviewer retrieval service and access policy in `Automated-License-Plate-Recognition/ALPR/backend/src/services/reviewer_violation_service.py`
- [ ] T221 [US15] Implement reviewer access routes and payload schemas in `Automated-License-Plate-Recognition/ALPR/backend/src/api/routes/reviewer_violations.py` and `Automated-License-Plate-Recognition/ALPR/backend/src/api/schemas/reviewer_violations.py`
- [ ] T222 [US15] Implement reviewer violation list and detail pages in `Automated-License-Plate-Recognition/ALPR/admin-web/src/pages/ReviewerViolationsPage.tsx` and `Automated-License-Plate-Recognition/ALPR/admin-web/src/components/reviewer/ViolationDetailPanel.tsx`
- [ ] T223 [US15] Implement explicit named status states for `Pending Upload`, `Upload Failed`, `Access Denied`, and `No Violations Available` in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/ui/status/OperatorStatusPresenter.kt` and `Automated-License-Plate-Recognition/ALPR/admin-web/src/components/reviewer/ReviewerStatusState.tsx`

**Checkpoint**: User Story 15 is independently testable from unauthorized decision through reviewer-visible uploaded record.

---

### Phase 5: User Story 16 - Data Protection Controls (Priority: P1)

**Goal**: Deliver encrypted transport/storage enforcement and explicit insecure-state handling across mobile, backend, and reviewer surfaces.

**Independent Test**: Sensitive violation and evidence data never proceeds over
unprotected transport or storage paths without an explicit blocked or flagged
state.

#### Tests for User Story 16

- [ ] T224 [P] [US16] Add backend contract tests for encrypted transport enforcement and insecure-request rejection in `Automated-License-Plate-Recognition/ALPR/backend/tests/contract/test_transport_protection_contract.py`
- [ ] T225 [P] [US16] Add backend integration tests for at-rest protection and storage-misconfiguration handling in `Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_storage_protection_policy.py`
- [ ] T226 [P] [US16] Add mobile integration tests for blocked upload when required protection is unavailable in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/androidTest/java/com/alpr/security/UploadProtectionPolicyTest.kt`

#### Implementation for User Story 16

- [ ] T227 [P] [US16] Implement backend transport-protection enforcement middleware in `Automated-License-Plate-Recognition/ALPR/backend/src/lib/transport_security.py`
- [ ] T228 [P] [US16] Implement at-rest protection policy checks for uploaded evidence and stored records in `Automated-License-Plate-Recognition/ALPR/backend/src/services/storage_protection_service.py`
- [ ] T229 [US16] Implement mobile-side upload protection preflight checks and explicit failure states in `Automated-License-Plate-Recognition/ALPR/mobile-app/app/src/main/java/com/alpr/security/UploadProtectionCoordinator.kt`

**Checkpoint**: User Story 16 is independently testable as a complete security-control increment.

---

### Phase 6: User Story 17 - Administrative Accountability (Priority: P2)

**Goal**: Deliver persistent audit logging for access and administrative
actions, including explicit unaudited-action surfacing when audit recording
fails.

**Independent Test**: Successful and failed admin events are auditable, and an
audit-recording failure leaves the underlying action accurate while surfacing
that it was not successfully audited.

#### Tests for User Story 17

- [ ] T230 [P] [US17] Add backend integration tests for successful and failed audit-entry creation in `Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_audit_entry_flow.py`
- [ ] T231 [P] [US17] Add backend integration tests for unaudited-action status when audit persistence fails in `Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_unaudited_action_status.py`
- [ ] T232 [P] [US17] Add web UI tests for explicit not-successfully-audited status rendering in `Automated-License-Plate-Recognition/ALPR/admin-web/tests/unit/audit-status-banner.test.tsx`

#### Implementation for User Story 17

- [ ] T233 [P] [US17] Implement backend audit-entry repository and write policy in `Automated-License-Plate-Recognition/ALPR/backend/src/repositories/audit_repository.py`
- [ ] T234 [P] [US17] Implement administrative-event audit service and unaudited-action outcome mapping in `Automated-License-Plate-Recognition/ALPR/backend/src/services/audit_event_service.py`
- [ ] T235 [US17] Implement admin audit-status route and shared status payload in `Automated-License-Plate-Recognition/ALPR/backend/src/api/routes/audit_status.py` and `Automated-License-Plate-Recognition/ALPR/backend/src/api/schemas/audit_status.py`
- [ ] T236 [US17] Implement admin-facing audit-status banner and detail panel in `Automated-License-Plate-Recognition/ALPR/admin-web/src/components/audit/AuditStatusBanner.tsx` and `Automated-License-Plate-Recognition/ALPR/admin-web/src/components/audit/AuditStatusDetail.tsx`

**Checkpoint**: User Story 17 is independently testable as a complete accountability increment.

---

### Phase 7: User Story 18 - Retention and Minimization Enforcement (Priority: P2)

**Goal**: Deliver retention-window enforcement, archival or deletion behavior,
preservation of in-policy records, and write-time minimization for stored
violation, evidence, and audit data.

**Independent Test**: Expired records are removed from active use according to
policy, in-policy records remain available, and only policy-permitted fields
persist.

#### Tests for User Story 18

- [ ] T237 [P] [US18] Add backend integration tests for violation/evidence/audit retention enforcement outcomes in `Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_retention_enforcement.py`
- [ ] T238 [P] [US18] Add backend integration tests for premature-deletion prevention and failed-retention-run handling in `Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_retention_failure_and_preservation.py`
- [ ] T239 [P] [US18] Add backend integration tests for field minimization and excess-field rejection in `Automated-License-Plate-Recognition/ALPR/backend/tests/integration/test_data_minimization_policy.py`

#### Implementation for User Story 18

- [ ] T240 [P] [US18] Implement retention-policy and enforcement-run repositories in `Automated-License-Plate-Recognition/ALPR/backend/src/repositories/retention_repository.py`
- [ ] T241 [P] [US18] Implement retention-window, archival, deletion, and preservation logic in `Automated-License-Plate-Recognition/ALPR/backend/src/services/retention_enforcement_service.py`
- [ ] T242 [US18] Implement minimization policy enforcement for uploaded violations, evidence, and audit records in `Automated-License-Plate-Recognition/ALPR/backend/src/services/data_minimization_service.py`

**Checkpoint**: User Story 18 is independently testable as a complete compliance-lifecycle increment.

---

### Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final consistency, validation, documentation, and performance work
across all user stories.

- [ ] T243 [P] Create a task-execution traceability report mapping implemented work to stories, FR/NFR/SC items, and AT coverage in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/implementation-traceability.md`
- [ ] T244 [P] Execute the quickstart validation workflow and record outcomes in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/quickstart-validation.md`
- [ ] T245 [P] Run a final documentation consistency pass across plan, spec, data model, contracts, and checklists in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/`
- [ ] T246 Review canonical `Automated-License-Plate-Recognition/UC_Scenarios/UC-18.md` through `UC-26.md` and `Automated-License-Plate-Recognition/AT/AT-18.md` through `AT-26.md` for downstream documentation updates in `Automated-License-Plate-Recognition/UC_Scenarios/` and `Automated-License-Plate-Recognition/AT/`
- [ ] T247 [P] Create monitoring and alert definitions or operational runbook notes for upload, reviewer retrieval, audit, encryption, and retention failures in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/operational-readiness.md`
- [ ] T248 [P] Capture UX copy review notes and screenshots for operator, reviewer, and admin status flows in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/ux-release-artifacts.md`
- [ ] T249 [P] Create a release rollback plan for local snapshot policy, upload/review APIs, audit persistence, and retention/minimization changes in `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/rollback-plan.md`

---

### Dependencies & Execution Order

#### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies.
- **Phase 2 (Foundational)**: Depends on Phase 1 and blocks all user stories.
- **Phase 3 (US14)**: Depends on Phase 2.
- **Phase 4 (US15)**: Depends on Phase 2 and can begin once US14 outputs are available for unauthorized decision handoff.
- **Phase 5 (US16)**: Depends on Phase 2 and can proceed in parallel with backend/reviewer work once the shared upload path exists.
- **Phase 6 (US17)**: Depends on Phase 2 and backend admin infrastructure.
- **Phase 7 (US18)**: Depends on Phase 2 and backend stored-record lifecycle infrastructure.
- **Phase 8 (Polish)**: Depends on the desired user story phases being complete.

#### User Story Dependencies

- **US14**: Independent after foundation; best MVP candidate.
- **US15**: Depends on US14 unauthorized-decision output but is independently testable once that handoff exists.
- **US16**: Independent after foundation for security-control enforcement.
- **US17**: Independent after foundation for auditability.
- **US18**: Independent after foundation for retention/minimization.

#### Dependency Graph

- `US14 -> US15`
- `US16`, `US17`, and `US18` can start after Phase 2
- `US15` can proceed alongside `US16`, `US17`, and `US18` after its local decision handoff is available

---

### Parallel Execution Examples

#### User Story 14

```bash
Task: "T204 [US14] Canonical normalization and local match tests"
Task: "T205 [US14] Snapshot availability policy tests"
Task: "T206 [US14] Authorized indicator UI tests"
```

#### User Story 15

```bash
Task: "T217 [US15] Violation evidence service"
Task: "T218 [US15] Upload queue manager"
Task: "T219 [US15] Uploaded violation and evidence models"
```

#### User Story 16

```bash
Task: "T224 [US16] Transport protection contract tests"
Task: "T227 [US16] Transport-protection middleware"
Task: "T228 [US16] Storage protection policy service"
```

#### User Story 17

```bash
Task: "T230 [US17] Audit entry integration tests"
Task: "T233 [US17] Audit repository"
Task: "T234 [US17] Audit event service"
```

#### User Story 18

```bash
Task: "T237 [US18] Retention enforcement tests"
Task: "T240 [US18] Retention repository"
Task: "T241 [US18] Retention enforcement service"
```

---

### Implementation Strategy

#### MVP First (User Story 14 Only)

1. Complete Phase 1 and Phase 2.
2. Complete Phase 3 (User Story 14).
3. Validate local match outcomes independently against `AT-18..20`.
4. Stop and demo the on-device decision MVP.

#### Incremental Delivery

1. Deliver US14 for local match and operator outcome.
2. Add US15 for evidence lifecycle and reviewer access.
3. Add US16 for data-protection controls.
4. Add US17 for administrative accountability.
5. Add US18 for retention and minimization enforcement.
6. Finish with Phase 8 cross-cutting validation and documentation.

#### Parallel Team Strategy

1. Team completes Setup and Foundational phases together.
2. After foundation:
   - Developer A: US14 then US15
   - Developer B: US16
   - Developer C: US17 and US18
3. Rejoin for Phase 8 validation and documentation updates.

#### Format Validation

- All tasks follow the required checklist format: `- [ ] T### [P?] [US?] Description with exact file path`.
- Setup, Foundational, and Polish tasks do not include a story label.
- Story-phase tasks all include `[US14]` through `[US18]`.
