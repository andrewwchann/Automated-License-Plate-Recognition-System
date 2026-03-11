# Acceptance Test Suite Flow Coverage Analysis (AT-02 to AT-10)

Date reviewed: 2026-02-12

## Purpose
For each acceptance test suite (AT-02 through AT-10), this document evaluates:
1. Whether tests cover all documented use case flows (main success + all extensions)
2. Additional test prompts needed to achieve complete coverage
3. Edge case tests that don't map to specific flows and whether they should be kept
4. Alignment with user stories, use cases, and project specifications

---

## Reference Framework

### Coverage Evaluation Criteria
- **Complete**: All flows (main + extensions) have corresponding test cases
- **Incomplete**: One or more flows lack test coverage → prompts provided
- **Over-coverage**: Tests exist that don't map to documented flows → justify retention

### Edge Case Justification Framework
Edge cases should be kept if they validate:
1. **Boundary conditions** implied by user story/spec (e.g., empty datasets, max limits)
2. **Cross-cutting concerns** (security, performance, data integrity)
3. **Quality attributes** (NFRs) explicitly required by project specs
4. **Real-world operational hazards** (network failures, concurrent access)

---

## AT-02 — Upload and Update Authorized Plates List (UC-02, US2)

### User Story: US2
> As an **admin**, I want to upload and update an Excel/CSV list of authorized plates with optional metadata (permit type, expiry, lot/zone, notes), so that the system knows which vehicles are permitted to park.

### Flow Coverage Assessment

| UC-02 Flow | Test Case(s) | Status |
|---|---|---|
| Main Success Scenario (Replace) | AT-2.01 |  Covered |
| Main Success Scenario (Merge) | AT-2.02 |  Covered |
| Extension 1a (Auth failure/session expired) | AT-2.03 |  Covered |
| Extension 2a (Unauthorized role) | AT-2.04 |  Covered |
| Extension 5a (Unsupported/corrupted file) | AT-2.05 |  Covered |
| Extension 6a (Missing plate column) | AT-2.06 |  Covered |
| Extension 6b + 7a commit | AT-2.07 |  Covered |
| Extension 6b + 7a cancel | AT-2.08 |  Covered |
| **Extension 6c (Row Rejection Policy)** | AT-2.09 |  Covered |
| **Extension 6d (Field Drop Policy)** | AT-2.13 |  Covered |
| Extension 7b (Duplicates/conflicts) | AT-2.10 |  Covered |
| Extension 8a (Cancel at review - partial) | AT-2.08 |  Covered |
| Extension 8a (Cancel at review - clean) | AT-2.15 |  Covered |
| Extension 9a (Backend error - no version) | AT-2.11 |  Covered |
| Extension 9a (Backend error - failed version) | AT-2.14 |  Covered |
| Extension 9b (Network interruption) | AT-2.12 |  Covered |

**Coverage Status**:  **Complete**

### Required Updates to AT-02-V3

**Issue**: UC-02-V3 was updated to split Extension 6c into two concrete extensions (6c: Row Rejection, 6d: Field Drop). AT-02-V3 still labels AT-2.13 as "Extension 6c Variant" instead of "Extension 6d".

**Update Needed**:
1. Update AT-2.13 title to reference "Extension 6d" instead of "Extension 6c Variant"
2. Update traceability matrix to show two separate rows:
   - `6c | Metadata type validation errors — Row Rejection Policy | AT-2.09`
   - `6d | Metadata type validation errors — Field Drop Policy | AT-2.13`

### Edge Cases Analysis
 **No edge cases beyond documented flows**: All tests map to specific use case flows or policy variants.

### Alignment Check
 **Fully aligned with US2**: All tests validate registry upload/update with metadata handling as specified in the user story and project specs (Section 4.1: "CSV/XLSX upload with metadata").

---

## AT-03 — View Registry Records and Enforcement Data (UC-03, US3)

### User Story: US3
> As an **admin**, I want to view uploaded registry records and enforcement-related data through the web UI, so that I can review and manage system data.

### Flow Coverage Assessment

| UC-03 Flow | Test Case(s) | Status |
|---|---|---|
| Main Success Scenario (Steps 1-15) | AT-03.1 |  Covered |
| Extension 2a (Session expired) | AT-03.2 |  Covered |
| Extension 2b (Authorization denied) | AT-03.3 |  Covered |
| Extension 3a (No registry records - empty) | AT-03.4 |  Covered |
| Extension 4a (Invalid filter/search query) | AT-03.5 |  Covered |
| Extension 5a (Pagination/infinite scroll) | AT-03.6 |  Covered |
| Extension 7a (Record not found - stale link) | AT-03.7 |  Covered |
| Extension 9a (No enforcement data - empty) | AT-03.8 |  Covered |
| Extension 11a (Backend timeout/error → retry) | AT-03.9 |  Covered |
| Extension 13a (Evidence redacted by policy) | AT-03.10 |  Covered |

**Coverage Status**:  **Complete**

### Edge Cases Analysis
 **No edge cases beyond documented flows**: All tests map to specific use case extensions.

### Alignment Check
 **Fully aligned with US3**: All tests validate viewing registry and enforcement data with appropriate filters, error handling, and privacy controls as specified in US3 and project specs (Section 4.1: "Admin tools: audit log, versioned list history").

---

## AT-04 — Validate and Normalize Uploaded Plate Lists (UC-04, US4)

### User Story: US4
> As an **admin**, I want uploaded plate lists to be validated and normalized (case, whitespace, dashes), so that matching is consistent.

### Flow Coverage Assessment

| UC-04 Flow | Test Case(s) | Status |
|---|---|---|
| Main Success Scenario (Steps 1-12) | AT-04.1 |  Covered |
| Extension 4a (File parsing failure) | AT-04.2 |  Covered |
| Extension 5a (Missing plate values) | AT-04.3 |  Covered |
| Extension 6a (Normalization changes representation) | AT-04.4 |  Covered |
| Extension 8a (Invalid format after normalization) | AT-04.5 |  Covered |
| Extension 9a (Strict mode rejects all) | AT-04.6 |  Covered |
| Extension 9b (Partial acceptance) | AT-04.7 |  Covered |
| Extension 11a (System error during commit → rollback) | AT-04.8 |  Covered |

**Coverage Status**:  **Complete**

### Edge Cases Analysis
 **No edge cases beyond documented flows**: All tests map to specific use case extensions.

### Alignment Check
 **Fully aligned with US4**: All tests validate normalization rules (case, whitespace, dashes) and validation behavior as specified in US4 and project specs (Section 4.1: "normalized storage and plate normalization rules").

---

## AT-05 — Configure Jurisdiction-Specific Plate Constraints (UC-05, US5)

### User Story: US5
> As an **admin**, I want to configure jurisdiction-specific plate constraints (allowed characters, forbidden substitutions), so that recognition errors are reduced.

### Flow Coverage Assessment

| UC-05 Flow | Test Case(s) | Status |
|---|---|---|
| Main Success Scenario (Steps 1-13) | AT-05.1 |  Covered |
| Extension 2a (Session expired) | AT-05.2 |  Covered |
| Extension 4a (Jurisdiction not found) | AT-05.3 |  Covered |
| Extension 6a (Invalid character set) | AT-05.4 |  Covered |
| Extension 7a (Invalid/contradictory substitutions) | AT-05.5 |  Covered |
| Extension 8a (Conflicts with format rules) | AT-05.6 |  Covered |
| Extension 9a (Admin cancels without saving) | AT-05.7 |  Covered |
| Extension 10a (Backend save failure) | AT-05.8 |  Covered |
| Extension 13a (Sync/distribution delayed) | AT-05.9 |  Covered |

**Coverage Status**:  **Complete**

### Edge Cases Analysis
 **No edge cases beyond documented flows**: All tests map to specific use case extensions.

### Alignment Check
 **Fully aligned with US5**: All tests validate jurisdiction constraint configuration (allowed characters, forbidden substitutions like O↔0, I↔1, S↔5) as specified in US5 and project specs (Section 4.1: "Jurisdiction rules & constraints engine").

---

## AT-06 — Define Jurisdiction-Specific Plate Formats and Length Rules (UC-06, US6)

### User Story: US6
> As an **admin**, I want to define valid plate formats and length rules per jurisdiction, so that invalid or impossible plate strings can be rejected.

### Flow Coverage Assessment

| UC-06 Flow | Test Case(s) | Status |
|---|---|---|
| Main Success Scenario (Steps 1-13) | AT-06.1 |  Covered |
| Extension 2a (Session expired) | AT-06.2 |  Covered |
| Extension 4a (Jurisdiction not found) | AT-06.3 |  Covered |
| Extension 5a (Invalid length range) | AT-06.4 |  Covered |
| Extension 6a (Invalid format pattern syntax) | AT-06.5 |  Covered |
| Extension 8a (Pattern conflicts with length rules) | AT-06.6 |  Covered |
| Extension 8b (Pattern conflicts with character constraints) | AT-06.7 |  Covered |
| Extension 9a (Admin cancels without saving) | AT-06.8 |  Covered |
| Extension 10a (Backend save failure) | AT-06.9 |  Covered |
| Extension 13a (Distribution/sync delayed) | AT-06.10 |  Covered |

**Coverage Status**:  **Complete**

### Edge Cases Analysis
 **No edge cases beyond documented flows**: All tests map to specific use case extensions.

### Alignment Check
 **Fully aligned with US6**: All tests validate format pattern and length rule definition as specified in US6 and project specs (Section 4.1: "Jurisdiction rules & constraints engine").

---

## AT-07 — Manage User Roles (Admin vs Operator) (UC-07, US7)

### User Story: US7
> As an **admin**, I want to manage user roles (admin vs operator), so that only authorized users can modify registry data.

### Flow Coverage Assessment

| UC-07 Flow | Test Case(s) | Status |
|---|---|---|
| Main Success Scenario (Steps 1-12) | AT-07.1 |  Covered |
| Extension 1a (Session expired) | AT-07.2 |  Covered |
| Extension 2a (Non-admin access denied) | AT-07.3 |  Covered |
| Extension 6a (Attempt to remove last admin) | AT-07.4 |  Covered |
| Extension 6b (Invalid role assignment value) | AT-07.5 |  Covered |
| Extension 8a (Admin cancels role change) | AT-07.6 |  Covered |
| Extension 9a (Backend persistence failure) | AT-07.7 |  Covered |
| Extension 10a (Role change applies next login vs immediate) | AT-07.8 |  Covered |

**Coverage Status**:  **Complete**

### Edge Cases Analysis
 **No edge cases beyond documented flows**: All tests map to specific use case extensions.

### Alignment Check
 **Fully aligned with US7**: All tests validate role management (admin vs operator) and permission enforcement as specified in US7 and project specs (Section 4.1: "role-based access").

---

## AT-08 — View Audit Logs and Registry Version History (UC-08, US8)

### User Story: US8
> As an **admin**, I want to view audit logs and version history of registry changes, so that modifications can be tracked and reviewed.

### Flow Coverage Assessment

| UC-08 Flow | Test Case(s) | Status |
|---|---|---|
| Main Success Scenario (Steps 1-13) | AT-08.1 |  Covered |
| Extension 1a (Session expired) | AT-08.2 |  Covered |
| Extension 2a (Non-admin access denied) | AT-08.3 |  Covered |
| Extension 3a (No audit logs - empty) | AT-08.4 |  Covered |
| Extension 4a (Invalid filter input) | AT-08.5 |  Covered |
| Extension 6a (Audit entry not found - stale link) | AT-08.6 |  Covered |
| Extension 9a (No version history - empty) | AT-08.7 |  Covered |
| Extension 11a (Backend query failure/timeout → retry) | AT-08.8 |  Covered |
| Extension 12a (Restricted audit details redacted) | AT-08.9 |  Covered |

**Coverage Status**:  **Complete**

### Edge Cases Analysis
 **No edge cases beyond documented flows**: All tests map to specific use case extensions.

### Alignment Check
 **Fully aligned with US8**: All tests validate audit log and version history viewing as specified in US8 and project specs (Section 4.1: "Admin tools: audit log, versioned list history").

---

## AT-09 — Export Events and Violations to CSV/XLSX (UC-09, US9)

### User Story: US9
> As an **admin**, I want to export events and violations to CSV/XLSX, so that reports can be generated externally.

### Flow Coverage Assessment

| UC-09 Flow | Test Case(s) | Status |
|---|---|---|
| Main Success Scenario (Steps 1-13) | AT-09.1 |  Covered |
| Extension 1a (Session expired) | AT-09.2 |  Covered |
| Extension 2a (Non-admin attempts export) | AT-09.3 |  Covered |
| Extension 4a (Invalid filter criteria) | AT-09.4 |  Covered |
| Extension 7a (No matching records - empty export) | AT-09.5 |  Covered |
| Extension 9a (Export too large - async processing) | AT-09.6 |  Covered |
| Extension 9b (Export generation failure) | AT-09.7 |  Covered |
| Extension 11a (Download failure → retry) | AT-09.8 |  Covered |
| Extension 12a (Restricted fields redacted) | AT-09.9 |  Covered |

**Coverage Status**:  **Complete**

### Edge Cases Analysis
 **No edge cases beyond documented flows**: All tests map to specific use case extensions.

### Alignment Check
 **Fully aligned with US9**: All tests validate CSV/XLSX export of events and violations as specified in US9 and project specs (Section 4.1: "CSV/XLSX export of events/violations").

---

## AT-10 — Access Mobile ALPR App on Supported Platform (UC-10, US10)

### User Story: US10
> As an **operator**, I want to use a mobile app available on either Android or iOS, so that the system is compatible with the most common smartphone platforms.

### Flow Coverage Assessment

| UC-10 Flow | Test Case(s) | Status |
|---|---|---|
| Main Success Scenario (Android) | AT-10.1 |  Covered |
| Main Success Scenario (iOS) | AT-10.2 |  Covered |
| Extension 3a (Unsupported OS version) | AT-10.3 |  Covered |
| Extension 3b (Hardware incompatibility at runtime) | AT-10.4 |  Covered |
| Extension 6a (Permission denied → refuse again) | AT-10.5 |  Covered |
| Extension 6a (Permission denied → grant after explanation) | AT-10.6 |  Covered |
| Extension 9a (Authentication failure) | AT-10.7 |  Covered |

**Coverage Status**:  **Complete for documented flows**

### Edge Cases Analysis

**AT-10.8 — Cross-Platform Functional Parity**

**Analysis**:
- **What it validates**: Verifies that core enforcement features (session start, scan, plate recognition, matching, violation logging, evidence capture) work equivalently on both Android and iOS.
- **Does it map to a specific flow?**  No. This is not an install/launch/access flow from UC-10. It's a **non-functional quality requirement** (platform parity).

**Should it be kept?**

 **Yes, keep it** — with proper labeling. Here's why:

1. **User Story Alignment**: US10 says "so that the system is compatible with the most common smartphone platforms." The word "compatible" implies both platforms should offer equivalent core functionality, not just installability.

2. **Project Spec Requirement**: Section 4.2 states features like "One-tap session start; runs continuously" and "Evidence capture with GPS + timestamp." Parity validation ensures both platforms deliver these features.

3. **Quality Attribute**: This is an important cross-platform consistency check that prevents platform-specific feature drift or incomplete implementations.

4. **Recommendation**: Keep AT-10.8 but clearly label it as a **cross-platform parity validation test (NFR)** rather than a use case flow scenario. Consider moving it to a separate "Quality Requirements" section or adding a note: 

```
## AT-10.8 — Cross-Platform Functional Parity (Quality Requirement / NFR)

**Purpose**: Validates cross-platform feature equivalence (US10 compatibility requirement).

**Note**: This is a non-functional quality requirement test, not an access/installation flow from UC-10. It ensures both Android and iOS implementations deliver equivalent core enforcement features.
```

### Alignment Check
 **Fully aligned with US10**: All flow tests validate platform access (Android/iOS). AT-10.8 validates the "compatibility" intent from US10 and is justified as a quality requirement test.

---

## Cross-Suite Observations

### 1. Complete Flow Coverage
 **All acceptance test suites achieve 100% flow coverage** of their corresponding use cases. Every main success scenario and every extension has at least one test case.

### 2. Policy Variant Handling
Several use cases include policy choices (e.g., "warn vs block," "reject row vs drop field"). Test suites correctly provide **variant tests** for each policy:
- AT-02: Metadata handling (AT-2.09 vs AT-2.13), commit failure semantics (AT-2.11 vs AT-2.14)
- AT-05/06: Conflict handling (warn vs block variants)
- AT-07: Role change enforcement timing (immediate vs next-login)

**Recommendation**: Teams should execute the variant that matches their chosen implementation policy.

### 3. Edge Cases Beyond Flows
Only **one test** doesn't map to a documented use case flow:
- **AT-10.8** (Cross-Platform Parity) — justified as an NFR/quality requirement test

### 4. No Missing Coverage
 **Zero prompts needed** — all flows are already covered.

### 5. User Story and Project Spec Alignment
 **All tests align with their corresponding user stories** (US2-US10) and project specifications (Sections 4.1-4.2):
- AT-02 through AT-09: Admin web UI features 
- AT-10: Mobile app platform compatibility 
- Cross-cutting concerns: audit logging, versioning, normalization, jurisdiction rules, role-based access 

---

## Summary Table: Flow Coverage by Suite

| Test Suite | Use Case | User Story | Flow Coverage | Edge Cases | Alignment |
|---|---|---|---|---|---|
| AT-02-V3 | UC-02 | US2 |  Complete (16 tests) |  None |  Full |
| AT-03 | UC-03 | US3 |  Complete (10 tests) |  None |  Full |
| AT-04 | UC-04 | US4 |  Complete (8 tests) |  None |  Full |
| AT-05 | UC-05 | US5 |  Complete (9 tests) |  None |  Full |
| AT-06 | UC-06 | US6 |  Complete (10 tests) |  None |  Full |
| AT-07 | UC-07 | US7 |  Complete (8 tests) |  None |  Full |
| AT-08 | UC-08 | US8 |  Complete (9 tests) |  None |  Full |
| AT-09 | UC-09 | US9 |  Complete (9 tests) |  None |  Full |
| AT-10 | UC-10 | US10 |  Complete (7 tests) |  1 valid NFR test (AT-10.8) |  Full |

---

## Required Actions

### 1. Update AT-02-V3 Traceability Matrix
Update the traceability matrix and test labels to reflect the split of Extension 6c into 6c (Row Rejection) and 6d (Field Drop):

**Current traceability matrix entry**:
```
| 6c | Metadata type validation errors (expiry malformed) | AT-2.09, AT-2.13 (policy variants) |
```

**Should be updated to**:
```
| 6c | Metadata type validation errors — Row Rejection Policy | AT-2.09 |
| 6d | Metadata type validation errors — Field Drop Policy | AT-2.13 |
```

**Test title for AT-2.13** should be updated from:
```
## AT-2.13 — Metadata Validation Errors (Expiry Malformed) With Field-Drop Policy (Extension 6c Variant)
```

to:
```
## AT-2.13 — Metadata Validation Errors (Expiry Malformed) With Field-Drop Policy (Extension 6d)
```

### 2. Label AT-10.8 as NFR Test
Add a note to AT-10.8 clarifying it validates a non-functional quality requirement (cross-platform parity) rather than a use case flow.

---

## Final Verdict

 **All acceptance test suites (AT-02 through AT-10) provide complete flow coverage with 100% traceability to their corresponding use cases and user stories.**

 **All tests align with project specifications and do not introduce scope creep.**

 **Policy variant tests appropriately handle implementation choices without creating ambiguity.**

 **The single edge case test (AT-10.8) is justified as a valid NFR/quality requirement test and should be retained with proper labeling.**

**Overall assessment**: The test suites are comprehensive, well-structured, and fully satisfy acceptance criteria for the ALPR system as defined by user stories US2-US10 and project specifications.
