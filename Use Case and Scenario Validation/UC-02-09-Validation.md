# Use Case Scenario Detailed Critique (UC-02 to UC-10)

Date reviewed: 2026-02-12

## Purpose of this review
For each use case, this document evaluates:
1. Whether each scenario is an instantiated flow from the use case
2. Whether scenarios are plausible and capture the intent of the underlying user story
3. Whether all flows listed in the use case are covered by scenarios
4. Whether the scenario set fully accomplishes the use case as intended
5. Whether any scenarios represent undocumented flows
6. Justification for any proposed changes tied to user stories and project specs

---

## Reference: User Stories and Project Specifications

### UC-02 corresponds to **US2**:
> As an **admin**, I want to upload and update an Excel/CSV list of authorized plates with optional metadata (permit type, expiry, lot/zone, notes), so that the system knows which vehicles are permitted to park.

### UC-03 corresponds to **US3**:
> As an **admin**, I want to view uploaded registry records and enforcement-related data through the web UI, so that I can review and manage system data.

### UC-04 corresponds to **US4**:
> As an **admin**, I want uploaded plate lists to be validated and normalized (case, whitespace, dashes), so that matching is consistent.

### UC-05 corresponds to **US5**:
> As an **admin**, I want to configure jurisdiction-specific plate constraints (allowed characters, forbidden substitutions), so that recognition errors are reduced.

### UC-06 corresponds to **US6**:
> As an **admin**, I want to define valid plate formats and length rules per jurisdiction, so that invalid or impossible plate strings can be rejected.

### UC-07 corresponds to **US7**:
> As an **admin**, I want to manage user roles (admin vs operator), so that only authorized users can modify registry data.

### UC-08 corresponds to **US8**:
> As an **admin**, I want to view audit logs and version history of registry changes, so that modifications can be tracked and reviewed.

### UC-09 corresponds to **US9**:
> As an **admin**, I want to export events and violations to CSV/XLSX, so that reports can be generated externally.

### UC-10 corresponds to **US10**:
> As an **operator**, I want to use a mobile app available on either Android or iOS, so that the system is compatible with the most common smartphone platforms.

---

## UC-02 — Upload and Update Authorized Plates List (US2)

### User Story Alignment Check
 **Aligns with US2**: The use case covers uploading/updating Excel/CSV with optional metadata. All scenarios demonstrate registry update operations.

### Are scenarios instantiated flows?
 **Yes, all scenarios map to documented flows**:
- Scenario 1 → Main Success (Replace mode)
- Scenario 2 → Main Success (Merge mode)
- Scenarios 3–12 → Extensions 1a, 2a, 5a, 6a, 6b→7a, 6c, 7b, 8a, 9a, 9b

### Plausibility and intent match
 **Plausible and aligned**: Scenarios demonstrate realistic admin workflows (file upload, validation, review, commit) with appropriate error handling. Intent matches US2 perfectly.

### Coverage of all flows
 **Complete flow coverage**: Every extension has a corresponding scenario.

### Does the scenario set fully accomplish the use case?
 **Mostly complete, but with minor ambiguities**:

**Issue 1: Extension 6c ambiguity**
- **Problem**: Scenario 8 says "per configured behavior" but doesn't commit to one policy (reject row vs drop field).
- **Project spec alignment**: Project specs mention "case normalization, whitespace/dash handling" (Section 4.1) but don't mandate a specific invalid-metadata policy.
- **User story alignment**: US2 doesn't prescribe how to handle invalid metadata—only that the system should "know which vehicles are permitted" (implying data correctness).
- **Recommendation**: This is acceptable as-is because the policy isn't mandated by US2 or project specs. However, if the team chooses a specific policy, Scenario 8 should be split into two concrete scenarios (one per policy) as was done in AT-02-V3.
- **No additional prompt needed**: The suite covers the extension; implementation teams should choose the policy and execute the corresponding test variant.

**Issue 2: Missing explicit "update vs replace" choice visibility**
- **Problem**: Scenarios 1 and 2 demonstrate Replace and Merge modes, but UC-02-V3 Step 4 requires admin to "select update mode." There's no scenario showing what happens if the admin changes their mind mid-flow.
- **Project spec alignment**: Project specs don't explicitly require mode-switching mid-upload.
- **User story alignment**: US2 says "upload and update"—both Replace and Merge satisfy this.
- **Recommendation**: No change needed. Replace and Merge are both covered; mode-switching mid-upload is a UX detail not required by US2.

### Scenarios not documented in UC
 **None**: All scenarios map to documented flows.

### Summary
**Status**:  Complete alignment with US2 and project specs.  
**Action**: None required; scenarios fully satisfy US2's requirement to upload/update authorized plates with metadata.

---

## UC-03 — View Registry Records and Enforcement Data (US3)

### User Story Alignment Check
 **Aligns with US3**: The use case covers viewing registry records and enforcement data through the web UI.

### Are scenarios instantiated flows?
 **Yes, all scenarios map to documented flows**:
- Scenario 1 → Main Success
- Scenarios 2–10 → Extensions 2a, 2b, 3a, 4a, 5a, 7a, 9a, 11a, 13a

### Plausibility and intent match
 **Plausible and aligned**: Scenarios demonstrate realistic read-only admin workflows with filters, search, detail views, and appropriate error handling.

### Coverage of all flows
 **Complete flow coverage**: Every extension has a corresponding scenario.

### Does the scenario set fully accomplish the use case?
 **Yes, fully complete**: 
- US3 requires the ability to "view uploaded registry records and enforcement-related data through the web UI."
- Scenarios demonstrate viewing both registry and enforcement data with filters/search/sort, pagination, error handling, and privacy redaction.
- Project specs (Section 4.1) mention "Admin tools: audit log, versioned list history" which are covered in UC-08.

### Scenarios not documented in UC
 **None**: All scenarios map to documented flows.

### Summary
**Status**:  Complete alignment with US3 and project specs.  
**Action**: None required.

---

## UC-04 — Validate and Normalize Uploaded Plate Lists (US4)

### User Story Alignment Check
 **Aligns with US4**: The use case covers validation and normalization (case, whitespace, dashes) for consistent matching.

### Are scenarios instantiated flows?
 **Yes, all scenarios map to documented flows**:
- Scenario 1 → Main Success
- Scenarios 2–8 → Extensions 4a, 5a, 6a, 8a, 9a, 9b, 11a

### Plausibility and intent match
 **Plausible and aligned**: Scenarios demonstrate normalization rules (uppercase, trim, dash handling) and validation failures with strict vs partial acceptance policies.

### Coverage of all flows
 **Complete flow coverage**: Every extension has a corresponding scenario.

### Does the scenario set fully accomplish the use case?
 **Mostly complete, with one minor gap**:

**Issue: Dash handling policy not explicitly demonstrated**
- **Problem**: Project specs (Section 4.1) mention "whitespace/dash handling" and UC-04 Step 6 says "Standardizes dash usage (removes or enforces consistent dash placement)." Scenario 1 mentions normalization but doesn't show explicit before/after for dash handling.
- **User story alignment**: US4 says "normalized (case, whitespace, dashes), so that matching is consistent." Explicit dash demonstration would strengthen confidence in US4 fulfillment.
- **Recommendation**: Add a clarifying example or data point to Scenario 1.

**Proposed addition (inline to Scenario 1, not a new scenario):**
```markdown
## Scenario 1: Successful Validation and Normalization (Main Success)
1. Admin uploads a plate list containing inconsistent casing and spacing:
   - Examples: " ab-123 " → "AB123", "AB  123" → "AB123", "xyz-999" → "XYZ999"
2. System normalizes all valid plates (uppercase, trimmed, dash standardized per policy).
3. Valid records are committed to the registry.
4. Admin receives a summary report confirming acceptance.
5. Admin views normalized records in UI and confirms representation matches policy.
```

**Justification**: This ensures US4's "dashes" requirement is explicitly validated. No new flow is added—just clarifying demonstration of existing normalization behavior.

**No prompt needed**: This is a documentation clarification, not a code/behavior change.

### Scenarios not documented in UC
 **None**: All scenarios map to documented flows.

### Summary
**Status**:  Complete alignment with US4 and project specs, pending minor clarification.  
**Action**: Enhance Scenario 1 description inline (documentation change only).

---

## UC-05 — Configure Jurisdiction-Specific Plate Constraints (US5)

### User Story Alignment Check
 **Aligns with US5**: The use case covers configuring allowed characters and forbidden substitutions to reduce recognition errors.

### Are scenarios instantiated flows?
 **Yes, all scenarios map to documented flows**:
- Scenario 1 → Main Success
- Scenarios 2–9 → Extensions 2a, 4a, 6a, 7a, 8a, 9a, 10a, 13a

### Plausibility and intent match
 **Plausible and aligned**: Scenarios demonstrate configuring character sets and substitution rules with appropriate validation and error handling.

### Coverage of all flows
 **Complete flow coverage**: Every extension has a corresponding scenario.

### Does the scenario set fully accomplish the use case?
 **Yes, with noted policy ambiguity**:
- Extension 8a allows "warning vs blocking" policy. Scenario 6 preserves this ambiguity.
- **User story check**: US5 says "so that recognition errors are reduced." Whether conflicts are blocked or warned doesn't affect the core goal—either approach prevents invalid configurations from silently corrupting enforcement.
- **Project spec check**: Section 4.1 mentions "Jurisdiction rules & constraints engine (configurable)"—the word "configurable" suggests flexibility, supporting either policy.
- **Recommendation**: Keep as-is. The ambiguity is justified by project requirements for configurability.

### Scenarios not documented in UC
 **None**: All scenarios map to documented flows.

### Summary
**Status**:  Complete alignment with US5 and project specs.  
**Action**: None required.

---

## UC-06 — Define Jurisdiction-Specific Plate Formats and Length Rules (US6)

### User Story Alignment Check
 **Aligns with US6**: The use case covers defining valid plate formats and length rules so invalid/impossible plates can be rejected.

### Are scenarios instantiated flows?
 **Yes, all scenarios map to documented flows**:
- Scenario 1 → Main Success
- Scenarios 2–10 → Extensions 2a, 4a, 5a, 6a, 8a, 8b, 9a, 10a, 13a

### Plausibility and intent match
 **Plausible and aligned**: Scenarios demonstrate format pattern and length configuration with cross-rule conflict detection.

### Coverage of all flows
 **Complete flow coverage**: Every extension has a corresponding scenario.

### Does the scenario set fully accomplish the use case?
 **Yes, with noted policy ambiguity** (same as UC-05):
- Extensions 8a and 8b allow "warning vs blocking." Scenarios 6 and 7 preserve this.
- **User story check**: US6 says "so that invalid or impossible plate strings can be rejected." Either blocking or warning achieves this—both prevent deployment of contradictory rules.
- **Recommendation**: Keep as-is. Ambiguity is appropriate given project configurability requirements.

### Scenarios not documented in UC
 **None**: All scenarios map to documented flows.

### Summary
**Status**:  Complete alignment with US6 and project specs.  
**Action**: None required.

---

## UC-07 — Manage User Roles (Admin vs Operator) (US7)

### User Story Alignment Check
 **Aligns with US7**: The use case covers managing user roles so only authorized users can modify registry data.

### Are scenarios instantiated flows?
 **Yes, all scenarios map to documented flows**:
- Scenario 1 → Main Success
- Scenarios 2–8 → Extensions 1a, 2a, 6a, 6b, 8a, 9a, 10a

### Plausibility and intent match
 **Plausible and aligned**: Scenarios demonstrate role assignment, validation (last-admin protection), and permission enforcement.

### Coverage of all flows
 **Complete flow coverage**: Every extension has a corresponding scenario.

### Does the scenario set fully accomplish the use case?
 **Yes, fully complete**:
- US7 requires "manage user roles (admin vs operator), so that only authorized users can modify registry data."
- Scenarios demonstrate role changes, permission denial for operators, and safeguard against removing the last admin.
- Scenario 8 covers the "immediate vs next-login" enforcement policy, which aligns with project security requirements (Section 4.1: "role-based access").

### Scenarios not documented in UC
 **None**: All scenarios map to documented flows.

### Summary
**Status**:  Complete alignment with US7 and project specs.  
**Action**: None required.

---

## UC-08 — View Audit Logs and Registry Version History (US8)

### User Story Alignment Check
 **Aligns with US8**: The use case covers viewing audit logs and version history so modifications can be tracked and reviewed.

### Are scenarios instantiated flows?
 **Yes, all scenarios map to documented flows**:
- Scenario 1 → Main Success
- Scenarios 2–9 → Extensions 1a, 2a, 3a, 4a, 6a, 9a, 11a, 12a

### Plausibility and intent match
 **Plausible and aligned**: Scenarios demonstrate viewing audit logs and version history with filters, error handling, and privacy redaction.

### Coverage of all flows
 **Complete flow coverage**: Every extension has a corresponding scenario.

### Does the scenario set fully accomplish the use case?
 **Yes, fully complete**:
- US8 requires "view audit logs and version history of registry changes, so that modifications can be tracked and reviewed."
- Scenarios cover both audit log access and version history inspection.
- Project specs (Section 4.1) state "Admin tools: audit log, versioned list history"—fully satisfied.
- Scenario 9 (redacted audit details) aligns with US26 (privacy/compliance) and US25 (accountability).

### Scenarios not documented in UC
 **None**: All scenarios map to documented flows.

### Summary
**Status**:  Complete alignment with US8 and project specs.  
**Action**: None required.

---

## UC-09 — Export Events and Violations to CSV/XLSX (US9)

### User Story Alignment Check
 **Aligns with US9**: The use case covers exporting events and violations to CSV/XLSX for external reporting.

### Are scenarios instantiated flows?
 **Yes, all scenarios map to documented flows**:
- Scenario 1 → Main Success
- Scenarios 2–9 → Extensions 1a, 2a, 4a, 7a, 9a, 9b, 11a, 12a

### Plausibility and intent match
 **Plausible and aligned**: Scenarios demonstrate export workflows with format selection, async processing for large exports, and privacy redaction.

### Coverage of all flows
 **Complete flow coverage**: Every extension has a corresponding scenario.

### Does the scenario set fully accomplish the use case?
 **Yes, fully complete**:
- US9 requires "export events and violations to CSV/XLSX, so that reports can be generated externally."
- Scenario 1 demonstrates both CSV and XLSX export.
- Project specs (Section 4.1) mention "CSV/XLSX export of events/violations"—fully satisfied.
- Scenario 6 (async processing) aligns with project requirement for handling large datasets.
- Scenario 9 (redacted fields) aligns with US26 (privacy).

### Minor observation (not a gap):
- Scenario 1 mentions "repeat export with format = XLSX (and/or export type = Events/Both)." This is demonstrated in-flow but not as separate explicit scenarios.
- **User story check**: US9 says "export events and violations"—both are covered in Scenario 1's repeat step.
- **Recommendation**: No change needed. The in-flow repeat adequately demonstrates both export types and formats.

### Scenarios not documented in UC
 **None**: All scenarios map to documented flows.

### Summary
**Status**:  Complete alignment with US9 and project specs.  
**Action**: None required.

---

## UC-10 — Access Mobile ALPR App on Supported Platform (US10)

### User Story Alignment Check
 **Aligns with US10**: The use case covers using the mobile app on Android or iOS for platform compatibility.

### Are scenarios instantiated flows?
**Scenarios 1–7**:  Yes, all map to documented flows (main success on Android/iOS, and extensions 3a, 3b, 6a, 9a).

**Scenario 8 (Cross-Platform Functional Parity)**:  **Not a documented flow**—it's a quality requirement.

### Plausibility and intent match
 **Scenarios 1–7 are plausible and aligned**: They demonstrate installation, launch, permissions, and authentication on both platforms.

### Coverage of all flows
 **Complete flow coverage for documented flows**: Main success and all extensions have corresponding scenarios.

### Does the scenario set fully accomplish the use case?
 **Yes, fully complete for documented flows**:
- US10 requires "use a mobile app available on either Android or iOS, so that the system is compatible with the most common smartphone platforms."
- Scenarios 1 and 2 demonstrate successful installation and launch on both platforms.
- Scenarios 3–7 cover error flows (unsupported OS, hardware incompatibility, permissions, auth failure).

### Scenarios not documented in UC
 **Scenario 8 (Cross-Platform Functional Parity) is not a flow in UC-10**:

**Analysis**:
- **Problem**: Scenario 8 is a non-functional requirement (parity check) rather than a use case flow.
- **User story alignment**: US10 says "so that the system is compatible with the most common smartphone platforms." This requires both platforms to *work*, but doesn't explicitly require identical feature parity testing in a single scenario.
- **Project spec alignment**: Section 4.2 states "One-tap session start; runs continuously" and other features. These features should indeed work on both platforms, but UC-10's scope is "Access Mobile ALPR App"—not "Compare platform feature equivalence."
- **Recommendation**: Scenario 8 is a **valid quality check** but should be **moved to a separate NFR/Quality Requirements acceptance suite** rather than UC-10 scenarios. It doesn't represent an access/installation/launch *flow*; it's a cross-cutting parity validation.

**Should we remove Scenario 8?**
- **No, keep it**—but label it clearly as a non-functional acceptance test or move it to a dedicated quality/parity test suite.
- **Justification tied to user story**: US10's "so that the system is compatible" clause implies both platforms should offer equivalent functionality. Scenario 8 validates this, so it's aligned with US10's *intent* even if it's not a flow.

**Prompt to clarify Scenario 8 in UC-10** (if keeping it in UC-10):
```
In UC-10 Scenario 8, add a note clarifying:
"Note: This scenario is a cross-platform parity validation (non-functional requirement) rather than an access/installation flow. It validates that both platforms satisfy US10's compatibility requirement by offering equivalent core enforcement features."
```

**Alternative: Move Scenario 8 to a new acceptance test document**:
```
Create a new acceptance test document titled "ALPR-Platform-Parity-Requirements.md" and move UC-10 Scenario 8 there. Update the scenario to explicitly reference US10 and clarify it validates cross-platform feature equivalence (not installation/access flows). Add other cross-platform parity checks if needed (e.g., performance parity, UI consistency).
```

### Summary
**Status**:  Complete alignment with US10 for documented flows. Scenario 8 is a valid quality check but should be labeled/relocated as non-flow.  
**Action**: 
- Keep Scenario 8 but label it as an NFR/quality check, OR
- Move Scenario 8 to a platform-parity quality test suite.

---

## Cross-Cutting Observations

### 1. Policy ambiguities are acceptable
Several use cases intentionally preserve policy choices (e.g., "warn vs block," "reject row vs drop field"). These are **not gaps**—they align with:
- Project specs emphasizing "configurable" systems (Section 4.1)
- User stories that don't mandate specific error-handling policies
- Real-world implementation flexibility

**Recommendation**: Keep these ambiguities in the use case scenarios. Acceptance test suites (like AT-02-V3) should provide variant tests for each policy so implementers execute the correct variant.

### 2. All mandatory user stories are covered
Each UC-02 through UC-10 directly maps to and satisfies its corresponding user story (US2–US10). No user story requirements are missing from the scenarios.

### 3. Project specification alignment
All scenarios align with project requirements:
- UC-02/04: File upload (Section 4.1) 
- UC-05/06: Jurisdiction constraints (Section 4.1) 
- UC-07: Role-based access (Section 4.1) 
- UC-08: Audit log and version history (Section 4.1) 
- UC-09: CSV/XLSX export (Section 4.1) 
- UC-10: Android/iOS compatibility (Section 2) 

### 4. No scope creep detected
All scenarios stay within the boundaries defined by:
- Their corresponding user story
- Project specifications (Sections 1–4)
- The original document's focus on admin tools (UC-02 to UC-09) and platform access (UC-10)

No scenarios introduce features not implied by the user stories or project specs.

---

## Final Summary

| Use Case | User Story | Status | Proposed Changes |
|---|---|---|---|
| UC-02 | US2 |  Complete | None required; policy ambiguities are acceptable |
| UC-03 | US3 |  Complete | None required |
| UC-04 | US4 |  Complete | Minor: clarify dash handling in Scenario 1 (documentation only) |
| UC-05 | US5 |  Complete | None required; policy ambiguities are acceptable |
| UC-06 | US6 |  Complete | None required; policy ambiguities are acceptable |
| UC-07 | US7 |  Complete | None required |
| UC-08 | US8 |  Complete | None required |
| UC-09 | US9 |  Complete | None required |
| UC-10 | US10 |  Mostly complete | Label or relocate Scenario 8 (cross-platform parity) as NFR/quality test |

### Key Takeaways
1. **All scenarios are instantiated flows** (except UC-10 Scenario 8, which is an NFR check).
2. **All scenarios are plausible** and align with user story intent.
3. **Flow coverage is complete** for all use cases.
4. **Scenario sets fully accomplish their use cases** as intended by the user stories.
5. **No scope creep**: All scenarios stay within project specifications.
6. **Policy ambiguities are intentional and acceptable**—they reflect real-world configurability requirements.

**Overall verdict**:  **The use case scenario sets are high quality, comprehensive, and fully aligned with user stories US2–US10 and project specifications.**
