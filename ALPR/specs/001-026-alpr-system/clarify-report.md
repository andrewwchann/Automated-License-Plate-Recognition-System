# Clarify Conversation: ALPR System Workflows (UC-01 to UC-26)

## Part I - Admin Portal Workflows (UC-01 to UC-09)


**Feature**: `001-026-alpr-system`  
**Spec**: `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md`  
**Date**: 2026-03-11  
**Scope**: `UC-01` admin login workflow clarification

### Summary

This file records the clarification conversation that was integrated into the
feature specification for `UC-01`.

### Transcript

#### Question 1

**Topic**: MFA policy for Admin login

**Recommended**: Option A - Mandatory MFA for all Admin accounts. This is the
safest default for an admin portal and gives the cleanest security and
acceptance-test boundary for login.

| Option | Description |
|--------|-------------|
| A | Require MFA for every Admin login |
| B | Require MFA only for some Admin accounts or environments |
| C | MFA is optional and not required for Admin login |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `C`

**Recorded decision**: MFA is optional and not required for Admin login.

#### Question 2

**Topic**: Authenticated non-admin behavior on admin-only access

**Recommended**: Option B - Redirect authenticated non-admin users to a
non-admin landing page after showing an insufficient-permissions message. This
preserves security without forcing unnecessary logout, and it matches the use
case's "redirect appropriately" language better than hard logout.

| Option | Description |
|--------|-------------|
| A | Log the user out immediately after the failed admin authorization check |
| B | Show insufficient-permissions message, then redirect to a non-admin landing page |
| C | Keep the user on the same page with an error and no redirect |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Show an insufficient-permissions message, then redirect
the user to a non-admin landing page.

#### Question 3

**Topic**: Audit scope for login-related admin access events

**Recommended**: Option B - Audit both successful admin logins and denied
admin-access attempts. That gives a stronger security trail for investigating
abuse and matches the portal's privileged nature better than logging successes
alone.

| Option | Description |
|--------|-------------|
| A | Audit successful admin logins only |
| B | Audit successful admin logins and denied admin-access attempts |
| C | Audit all login attempts, including invalid-credential failures |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Audit successful admin logins and denied admin-access
attempts.

#### Question 4

**Topic**: Audit policy for invalid-credential failures

**Recommended**: Option B - Audit repeated or rate-limited invalid credential
failures, but not every single mistyped login by default. That gives useful
security visibility without creating unnecessary log noise for normal user
mistakes.

| Option | Description |
|--------|-------------|
| A | Audit every invalid-credential login failure |
| B | Audit invalid-credential failures only when they cross a suspicious threshold or lockout condition |
| C | Do not audit invalid-credential failures; audit only successful logins and denied admin-only access after authentication |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Audit invalid-credential failures only when they cross a
suspicious threshold or other security-alert condition.

#### Question 5

**Topic**: Failed-login lockout policy

**Recommended**: Option B - Lock the account after 5 consecutive failed login
attempts until an admin or reset flow restores access. This is a common
security baseline and gives a clear, testable acceptance condition without
being overly aggressive.

| Option | Description |
|--------|-------------|
| A | No account lockout; users can retry indefinitely |
| B | Lock the account after 5 consecutive failed attempts |
| C | Lock the account after 10 consecutive failed attempts |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `A`

**Recorded decision**: No account lockout; users can retry indefinitely.

### Final Decisions

- MFA is optional and not required for Admin login.
- Authenticated non-admin users are redirected to a non-admin landing page.
- Successful admin logins and denied admin-only access attempts are audited.
- Invalid-credential failures are audited only when they cross a suspicious
  threshold or other security-alert condition.
- There is no automatic account lockout for repeated failed login attempts.

### UC-02 Follow-up

#### Question 6

**Topic**: Merge matching scope for authorized plate records

**Recommended**: Option B - Treat uploaded records as jurisdiction-scoped, with
merge or upsert matching on normalized plate within the selected jurisdiction.

| Option | Description |
|--------|-------------|
| A | Registry records are global; merge matches by normalized plate across the entire system |
| B | Registry records are jurisdiction-scoped; merge matches by normalized plate within the selected jurisdiction |
| C | Registry records are jurisdiction-scoped; merge matches by normalized plate plus another metadata field |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Match by normalized plate within the selected
jurisdiction.

#### Question 7

**Topic**: `Replace` mode overwrite scope

**Recommended**: Option B - `Replace` mode should overwrite only the selected
jurisdiction's registry records.

| Option | Description |
|--------|-------------|
| A | `Replace` mode overwrites the entire authorized plate registry across all jurisdictions |
| B | `Replace` mode overwrites only records in the selected jurisdiction |
| C | `Replace` mode overwrites only records currently returned by the chosen filters or constraint set |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: `Replace` mode overwrites only records in the selected
jurisdiction.

#### Question 8

**Topic**: Jurisdiction selection requirement

**Recommended**: Option A - Every upload must specify exactly one target
jurisdiction.

| Option | Description |
|--------|-------------|
| A | Every upload must specify exactly one target jurisdiction |
| B | Jurisdiction is optional; if omitted, the system uses a global/default registry scope |
| C | Jurisdiction is optional only for `Replace` mode, but required for `Merge` mode |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `A`

**Recorded decision**: Every upload must specify exactly one target
jurisdiction.

#### Question 9

**Topic**: Mixed-validity upload handling

**Recommended**: Option B - Mixed-validity uploads go to review, and the admin
chooses commit-valid-rows or cancel.

| Option | Description |
|--------|-------------|
| A | Any invalid row rejects the entire upload automatically |
| B | Mixed-validity uploads go to review, and the admin chooses commit-valid-rows or cancel |
| C | Valid rows are always committed automatically, even if invalid rows exist |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Send mixed-validity uploads to review and let the admin
choose commit-valid-rows or cancel.

#### Question 10

**Topic**: Duplicate normalized plate resolution inside the uploaded file

**Recommended**: Option B - Use last occurrence wins for duplicate normalized
plates within the uploaded file.

| Option | Description |
|--------|-------------|
| A | Reject the upload when the file contains duplicate normalized plates |
| B | Resolve duplicates within the uploaded file by using the last occurrence |
| C | Resolve duplicates within the uploaded file by using the first occurrence |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Use the last occurrence in the uploaded file.

### UC-02 New Session

#### Question 11

**Topic**: Version history behavior on commit failure

**Recommended**: Option A - If commit fails, do not create any new registry
version record.

| Option | Description |
|--------|-------------|
| A | If commit fails, no new registry version record is created |
| B | If commit fails, create a failed or inactive version record for traceability |
| C | If commit fails, keep a temporary staged version record that is invisible outside admin retry flow |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `A`

**Recorded decision**: No new registry version record is created on commit
failure.

#### Question 12

**Topic**: Recovery from network interruption during upload or commit

**Recommended**: Option C - Mark status as unknown, require version-history
check, and re-upload if no new version exists.

| Option | Description |
|--------|-------------|
| A | Automatically retry the upload or commit in the background until it succeeds or fails definitively |
| B | Keep a staged upload so the admin can retry the commit directly without re-uploading |
| C | Mark status as unknown, require the admin to check version history, and re-upload if no new version exists |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `C`

**Recorded decision**: Mark status as unknown, require a version-history
check, and re-upload if no new version exists.

#### Question 13

**Topic**: Column-header mapping strictness

**Recommended**: Option B - Require an exact or clearly mapped `plate` column,
and allow documented aliases for optional metadata columns.

| Option | Description |
|--------|-------------|
| A | Require exact header names for all columns, including optional metadata |
| B | Require an exact or clearly mapped `plate` column, and allow documented aliases for optional metadata columns |
| C | Infer all columns heuristically from content without requiring explicit header mapping |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Require an exact or clearly mapped `plate` column and
allow documented aliases for optional metadata columns.

#### Question 14

**Topic**: Maximum upload size

**Recommended**: Option B - Allow up to 10,000 rows per upload.

| Option | Description |
|--------|-------------|
| A | Allow up to 1,000 rows per upload |
| B | Allow up to 10,000 rows per upload |
| C | Allow up to 100,000 rows per upload |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Allow up to 10,000 rows per upload.

#### Question 15

**Topic**: Review-summary performance target

**Recommended**: Option B - A supported upload of up to 10,000 rows should
reach the review summary within 30 seconds.

| Option | Description |
|--------|-------------|
| A | Reach review summary within 10 seconds |
| B | Reach review summary within 30 seconds |
| C | Reach review summary within 60 seconds |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Reach the review summary within 30 seconds for uploads
of up to 10,000 rows.

### UC-03 Session

#### Question 16

**Topic**: Enforcement Data scope

**Recommended**: Option B - Show both scan events and potential violations in
the Enforcement Data section.

| Option | Description |
|--------|-------------|
| A | Show only potential violations in the Enforcement Data section |
| B | Show both scan events and potential violations in the Enforcement Data section |
| C | Show only scan events in the Enforcement Data section |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Show both scan events and potential violations, with
filtering by record type.

#### Question 17

**Topic**: Audit logging granularity for UC-03 viewing actions

**Recommended**: Option B - Audit detail-view opens only.

| Option | Description |
|--------|-------------|
| A | Audit both list-view loads and detail-view opens |
| B | Audit detail-view opens only |
| C | Do not audit viewing actions in UC-03 |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `recommended`

**Recorded decision**: Audit record detail-view opens, but not routine
list-view loads.

#### Question 18

**Topic**: Restricted evidence visibility in UC-03

**Recommended**: Option B - When evidence is restricted, show metadata only
and redact images and exact location.

| Option | Description |
|--------|-------------|
| A | Admins can always see full evidence, including images and exact location |
| B | When restricted, show evidence metadata only and redact images and exact location |
| C | When restricted, show images but redact exact location only |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Show evidence metadata only and redact images and exact
location when evidence is restricted.

#### Question 19

**Topic**: Large-result navigation pattern for UC-03 list views

**Recommended**: Option A - Use explicit pagination rather than infinite
scroll for both registry and enforcement lists. It gives better state
retention for audit and review workflows, clearer recovery, and simpler
acceptance testing for large result sets.

| Option | Description |
|--------|-------------|
| A | Use pagination for large result sets |
| B | Use infinite scroll for large result sets |
| C | Use pagination for registry records and infinite scroll for enforcement data |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `A`

**Recorded decision**: Use explicit pagination for large result sets.

#### Question 20

**Topic**: Recovery behavior for backend list-query failures in UC-03

**Recommended**: Option B - Show an error state with a retry action and
preserve the current page context and filters. That matches `UC-03` and
`AT-03.9` best and gives deterministic recovery without hidden retries.

| Option | Description |
|--------|-------------|
| A | Automatically retry the failed list query in the background until it succeeds or times out definitively |
| B | Show an error state with a retry action and preserve the current filters or context |
| C | Show an error state and require the admin to refresh or navigate away manually |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Show an error state with a retry action and preserve
the current filters or context.

### UC-04 Session

#### Question 21

**Topic**: Dash-handling policy during plate normalization

**Recommended**: Option B - Remove dashes by default, but preserve or enforce
them when the active jurisdiction format rules explicitly require dash
placement. That keeps matching consistent by default while still supporting
jurisdiction-specific formatting later in the spec.

| Option | Description |
|--------|-------------|
| A | Always remove all dashes during normalization and store only the dashless form |
| B | Remove dashes by default, but preserve or enforce them when the active jurisdiction format rules explicitly require dash placement |
| C | Always preserve a normalized dash pattern in stored plates whenever the input contains dashes |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Remove dashes by default, but preserve or enforce them
when the active jurisdiction format rules explicitly require dash placement.

#### Question 22

**Topic**: Rejected-row reporting detail in the validation summary

**Recommended**: Option B - Show row-level rejection reasons with a stable row
reference in the validation summary. That gives admins enough information to
fix bad uploads without exposing unnecessary raw-data duplication.

| Option | Description |
|--------|-------------|
| A | Summary shows only aggregate counts of accepted and rejected rows |
| B | Summary shows each rejected row with a row reference and rejection reason |
| C | Summary shows each rejected row with the full raw row contents and rejection reason |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `recommended`

**Recorded decision**: Show each rejected row with a row reference and
rejection reason.

#### Question 23

**Topic**: Whether strict whole-upload rejection still exists for mixed-validity uploads

**Recommended**: Option B - Keep one consistent upload-validation policy:
mixed-validity uploads always go to review, and the admin chooses whether to
commit valid rows only or cancel. This matches the decisions already locked
into `UC-02` and removes a direct contradiction with the old `UC-04`
strict-mode branch.

| Option | Description |
|--------|-------------|
| A | Support both strict whole-upload rejection mode and partial-acceptance mode as configurable policies |
| B | Remove strict mode; mixed-validity uploads always go to review and the admin chooses commit-valid-rows or cancel |
| C | Keep strict whole-upload rejection only and remove partial acceptance |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `recommended`

**Recorded decision**: Remove strict mode; mixed-validity uploads always go to
review and the admin chooses commit-valid-rows or cancel.

#### Question 24

**Topic**: Whether enforcement matching reuses registry normalization rules

**Recommended**: Option A - Use the same normalization rules for enforcement
matching that are used for stored registry plates. This removes avoidable false
mismatches and keeps acceptance behavior coherent across upload and enforcement
workflows.

| Option | Description |
|--------|-------------|
| A | Enforcement matching applies the same canonical normalization rules used for stored registry plates before comparison |
| B | Enforcement matching may use a looser comparison than registry storage normalization |
| C | Enforcement matching compares raw recognized plate strings directly against stored registry values without extra normalization |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `A`

**Recorded decision**: Apply the same canonical normalization rules used for
stored registry plates before comparison.

#### Question 25

**Topic**: How normalization changes are shown for accepted rows

**Recommended**: Option B - For accepted rows whose stored value changes during
normalization, show the row reference plus the before/after normalized result
in the review summary. That gives admins concrete visibility into automatic
normalization without flooding the UI with raw details for every accepted row.

| Option | Description |
|--------|-------------|
| A | Do not show per-row normalization changes; only indicate that normalization may occur |
| B | Show each changed accepted row with its row reference and before/after normalized value |
| C | Show only an aggregate count of rows changed by normalization |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `recommended`

**Recorded decision**: Show each changed accepted row with its row reference
and before/after normalized value.

### UC-05 Session

#### Question 26

**Topic**: Conflict policy between character constraints and active format rules

**Recommended**: Option B - Treat conflicts between character constraints and
active format rules as blocking errors. That keeps the jurisdiction rule set
internally consistent and avoids downstream matching ambiguity.

| Option | Description |
|--------|-------------|
| A | Show a warning but allow the admin to save conflicting constraints after confirmation |
| B | Block the save until the conflict with active format rules is resolved |
| C | Allow save and automatically adjust the conflicting format or constraint rules |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Conflicts with active format rules are blocking errors;
the save is blocked until the conflict is resolved.

#### Question 27

**Topic**: Whether this workflow can create new jurisdictions

**Recommended**: Option B - Allow admins to edit existing jurisdictions only,
not create new ones from this workflow. That keeps `UC-05` focused on
constraint management and avoids introducing a separate jurisdiction lifecycle
flow implicitly.

| Option | Description |
|--------|-------------|
| A | Admins can create new jurisdictions and edit existing ones in this workflow |
| B | Admins can edit existing jurisdictions only; new jurisdiction creation is out of scope here |
| C | Admins can create a new jurisdiction only by duplicating an existing one |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Admins can edit existing jurisdictions only; new
jurisdiction creation is out of scope in this workflow.

#### Question 28

**Topic**: How forbidden substitutions are modeled

**Recommended**: Option B - Treat forbidden substitutions as symmetric
unordered groups, so `{O,0}` means both directions are disallowed within the
same ambiguity set. That matches the use case examples and avoids
directional-rule inconsistencies.

| Option | Description |
|--------|-------------|
| A | Forbidden substitutions are directional mappings and must be entered separately for each direction |
| B | Forbidden substitutions are symmetric unordered groups or pairs |
| C | Forbidden substitutions are only predefined system templates; admins cannot define custom groups |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Forbidden substitutions are symmetric unordered groups
or pairs.

#### Question 29

**Topic**: Which characters may appear in a forbidden substitution group

**Recommended**: Option B - Every character used in a forbidden substitution
group must already be present in that jurisdiction's allowed character set.
That keeps the rules internally coherent and makes validation deterministic.

| Option | Description |
|--------|-------------|
| A | Forbidden substitution groups may include characters that are not currently allowed, as future-proof placeholders |
| B | Every character in a forbidden substitution group must already be in the allowed character set |
| C | Forbidden substitution groups may include disallowed characters only if the admin adds a justification note |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Every character in a forbidden substitution group must
already be in the allowed character set.

#### Question 30

**Topic**: How delayed sync is handled after a successful constraint save

**Recommended**: Option B - If sync is delayed, save the constraints
successfully, mark them as `pending sync`, and show that status in the
jurisdiction settings view. That matches `UC-05` and `AT-05.9` and avoids
coupling rule authoring to immediate distribution availability.

| Option | Description |
|--------|-------------|
| A | Block the save if sync/distribution cannot be marked immediately |
| B | Save successfully, mark the configuration as pending sync, and display that status |
| C | Save successfully but hide sync delay from the admin unless they open a separate audit or status page |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Save successfully, mark the configuration as pending
sync, and display that status.

### UC-06 Session

#### Question 31

**Topic**: Pattern language used for jurisdiction format rules

**Recommended**: Option B - Use structured pattern templates such as `L` and
`D` rather than raw regex authoring. That gives admins a safer, more testable
rule language and matches the acceptance examples already used in `UC-06`.

| Option | Description |
|--------|-------------|
| A | Admins define format rules using raw regex patterns |
| B | Admins define format rules using structured token templates such as `L` and `D` |
| C | Support both raw regex and structured token templates in the same workflow |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Admins define format rules using structured token
templates such as `L` and `D`.

#### Question 32

**Topic**: What plate form jurisdiction format rules evaluate

**Recommended**: Option B - Evaluate jurisdiction format rules against the
normalized plate form, not the raw input string. That keeps `UC-06` aligned
with the normalization decisions already made in `UC-04`.

| Option | Description |
|--------|-------------|
| A | Format rules are evaluated against raw plate input before normalization |
| B | Format rules are evaluated against the normalized plate form |
| C | Evaluate both raw and normalized forms and accept either if one passes |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Format rules are evaluated against the normalized plate
form.

#### Question 33

**Topic**: How many active patterns a jurisdiction may have

**Recommended**: Option B - Allow multiple patterns per jurisdiction, with up
to 10 active patterns. That fits the use case's "one or more valid patterns"
language and covers common real-world plate variants without making validation
open-ended.

| Option | Description |
|--------|-------------|
| A | Exactly one active pattern is allowed per jurisdiction |
| B | Multiple active patterns are allowed, up to 10 per jurisdiction |
| C | Unlimited active patterns are allowed per jurisdiction |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Multiple active patterns are allowed, up to 10 per
jurisdiction.

#### Question 34

**Topic**: How delayed sync is handled after a successful format-rule save

**Recommended**: Option B - If distribution is delayed, save the format-rule
set successfully, mark it as `pending sync`, and show that status in the
jurisdiction settings view. That keeps `UC-06` aligned with the constraint-rule
behavior already established in `UC-05`.

| Option | Description |
|--------|-------------|
| A | Block the save if distribution cannot be marked immediately |
| B | Save successfully, mark the rule set as pending sync, and display that status |
| C | Save successfully but do not surface pending-sync status in the main rules view |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Save successfully, mark the rule set as pending sync,
and display that status.

#### Question 35

**Topic**: How many active patterns a plate must satisfy

**Recommended**: Option B - A plate is valid if it matches at least one active
format pattern for the jurisdiction. That is the only workable interpretation
when multiple active patterns are allowed, and it matches how jurisdictions can
have several legitimate plate families.

| Option | Description |
|--------|-------------|
| A | A plate must satisfy all active patterns for the jurisdiction |
| B | A plate is accepted if it satisfies any one active pattern for the jurisdiction |
| C | The system picks one designated primary pattern and ignores the rest during validation |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: A plate is accepted if it satisfies any one active
pattern for the jurisdiction.

### UC-07 Session

#### Question 36

**Topic**: When role changes take effect for the affected user

**Recommended**: Option B - Role changes should take effect on the user's next
login, not mid-session. That is safer for session consistency and matches the
current spec wording already leaning that way.

| Option | Description |
|--------|-------------|
| A | Role changes take effect immediately in existing active sessions |
| B | Role changes take effect on the affected user's next login |
| C | Promotions to Admin take effect immediately, but demotions take effect on next login |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Role changes take effect on the affected user's next
login.

#### Question 37

**Topic**: Whether this workflow creates new user accounts

**Recommended**: Option B - Keep `UC-07` scoped to role changes for existing
user accounts only. That matches the current spec better and avoids silently
introducing user-provisioning requirements.

| Option | Description |
|--------|-------------|
| A | This workflow includes creating new user accounts and assigning their initial roles |
| B | This workflow manages roles for existing user accounts only; user creation is out of scope |
| C | This workflow can create new users only through an invite flow tied to role assignment |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: This workflow manages roles for existing user accounts
only; user creation is out of scope.

#### Question 38

**Topic**: Whether Admins can change their own role

**Recommended**: Option B - Admins should not be able to change their own role
through this workflow. That removes a fragile edge case, avoids accidental
lockout or privilege handoff mistakes, and keeps role changes clearly
separated between acting admin and target account.

| Option | Description |
|--------|-------------|
| A | Admins can never change their own role |
| B | Admins can demote themselves only if at least one other Admin remains |
| C | Admins can always demote themselves, even if it would leave no Admins |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `A`

**Recorded decision**: Admins can never change their own role through this
workflow.

#### Question 39

**Topic**: Which role-management actions are audited

**Recommended**: Option B - Audit both successful role changes and blocked
role-change attempts. Role assignment is a privileged security boundary, so
failed attempts can be meaningful security events.

| Option | Description |
|--------|-------------|
| A | Audit successful role changes only |
| B | Audit successful role changes and blocked role-change attempts |
| C | Do not audit role-management actions beyond general page access |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `A`

**Recorded decision**: Audit successful role changes only.

#### Question 40

**Topic**: How next-login enforcement is communicated after a successful role change

**Recommended**: Option B - After saving a role change, show the acting Admin
confirmation that the new role will apply on the affected user's next login.
That makes the next-login policy explicit at the point of action without
requiring extra notification infrastructure.

| Option | Description |
|--------|-------------|
| A | Do not show any explicit next-login notice after save |
| B | Show the acting Admin a confirmation that the role change applies on the affected user’s next login |
| C | Show the acting Admin confirmation and also require a notice to the affected user in their current session |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Show the acting Admin a confirmation that the role
change applies on the affected user's next login.

### UC-08 Session

#### Question 41

**Topic**: Which audit/version viewing actions are audited

**Recommended**: Option B - Audit detail-view opens for audit entries and
registry versions, but not every list-view load. That gives a useful access
trail for sensitive change history without excessive noise from routine
browsing.

| Option | Description |
|--------|-------------|
| A | Audit both list-view loads and detail-view opens for audit logs and version history |
| B | Audit detail-view opens only |
| C | Do not audit viewing actions in this workflow |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Audit detail-view opens only for audit entries and
registry versions.

#### Question 42

**Topic**: How audit and version details are shown when full diffs are unavailable

**Recommended**: Option B - Show before/after values when they exist, and
otherwise show a structured change summary. That fits the mixed data shapes
already implied by audit logs and version history without forcing every event
type into a fake diff model.

| Option | Description |
|--------|-------------|
| A | Every audit and version detail must always show explicit before/after field values |
| B | Show before/after values when available, otherwise show a structured change summary |
| C | Show summary text only; do not expose before/after values in detail views |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Show before/after values when available; otherwise show
a structured change summary.

#### Question 43

**Topic**: What registry version detail views should expose

**Recommended**: Option B - Registry version details should show a summarized
diff plus key metadata, not a full raw snapshot dump. That keeps version review
usable for admins and reduces accidental exposure of unnecessary data.

| Option | Description |
|--------|-------------|
| A | Show the full stored registry snapshot for the selected version |
| B | Show a summarized diff and key metadata for the selected version |
| C | Show metadata only; no diff information in version details |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Show a summarized diff and key metadata for the
selected version.

#### Question 44

**Topic**: How invalid audit/version filters are handled

**Recommended**: Option B - Invalid filter input should leave the last valid
results visible while showing a validation message near the filter controls.
That preserves context during review and matches the acceptance suite.

| Option | Description |
|--------|-------------|
| A | Clear the results and show only a validation error when filters are invalid |
| B | Keep the last valid results visible and show a validation message |
| C | Automatically coerce invalid filters into the nearest valid values without showing an error |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Keep the last valid results visible and show a
validation message.

#### Question 45

**Topic**: How restricted audit or version details are shown

**Recommended**: Option B - When audit or version details contain restricted
fields, show permitted metadata and redact the restricted values with an
explicit policy note. That preserves reviewability without leaking sensitive
data and matches the existing redaction posture used elsewhere in the spec.

| Option | Description |
|--------|-------------|
| A | Admins can always see full audit and version detail fields, including sensitive values |
| B | Show permitted metadata and redact restricted fields with an explicit indication that redaction was applied |
| C | Hide the entire entry or version detail if any restricted field is present |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Show permitted metadata and redact restricted fields
with an explicit indication that redaction was applied.

### UC-09 Session

#### Question 46

**Topic**: How export type `Both` is structured

**Recommended**: Option B - When the admin chooses `Both`, generate a single
workbook or archive outcome with one logical dataset per record type rather
than flattening events and violations into one mixed table. That keeps schemas
coherent and avoids lossy column merging.

| Option | Description |
|--------|-------------|
| A | Export `Both` as one combined flat table containing events and violations together |
| B | Export `Both` as separate datasets within one export outcome (for example, separate sheets/files for events and violations) |
| C | Do not support `Both`; require the admin to export events and violations separately |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Export separate datasets for events and violations
within one export outcome.

#### Question 47

**Topic**: How empty export results are handled

**Recommended**: Option B - When filters return no matching records, warn the
admin and let them choose whether to proceed with a headers-only export or
cancel. That matches the use case and acceptance suite best and avoids
generating empty files silently.

| Option | Description |
|--------|-------------|
| A | Always generate a headers-only export automatically when no records match |
| B | Warn the admin and let them choose whether to proceed with a headers-only export or cancel |
| C | Block export entirely when no records match |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Warn the admin and let them choose whether to proceed
with a headers-only export or cancel.

#### Question 48

**Topic**: How large export jobs are surfaced to the admin

**Recommended**: Option B - Large exports should show queued or in-progress
status in the UI and become available later through a secure download list or
status view. That gives deterministic admin feedback and matches the acceptance
flow better than relying only on out-of-band notification.

| Option | Description |
|--------|-------------|
| A | Large exports notify the admin only through an external channel such as email |
| B | Large exports show queued/in-progress status in the admin UI and later provide a secure download there |
| C | Large exports must remain synchronous; background export is out of scope |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Show queued or in-progress status in the admin UI and
later provide secure download there when ready.

#### Question 49

**Topic**: How long completed export files remain available

**Recommended**: Option B - Successful exports should be available for
re-download for 24 hours before expiring. That is a practical balance between
operational convenience and security exposure.

| Option | Description |
|--------|-------------|
| A | Export files are one-time downloads and are discarded immediately after first successful download |
| B | Export files remain available for secure re-download for 24 hours |
| C | Export files remain available indefinitely until an admin deletes them |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Completed export files remain available for secure
re-download for 24 hours.

#### Question 50

**Topic**: How restricted export fields are represented

**Recommended**: Option B - When restricted fields are excluded from an export,
keep the column present with a clear redacted label rather than dropping it
silently. That preserves schema stability for downstream reviewers and makes
policy-driven omission explicit.

| Option | Description |
|--------|-------------|
| A | Omit restricted columns entirely from the export file |
| B | Keep restricted columns present but fill restricted values with a clear redacted label |
| C | Allow the admin to choose per export whether restricted columns are omitted or redacted |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `B`

**Recorded decision**: Keep restricted columns present and fill restricted
values with a clear redacted label.

### UC-02 Final Policy Session

#### Question 51

**Topic**: How rows with invalid metadata are handled

**Recommended**: Option A - Reject the entire row when metadata is invalid.
This is the safer default for registry integrity, keeps review outcomes
unambiguous, and matches the spec's current validation posture better than
silently dropping fields.

| Option | Description |
|--------|-------------|
| A | Reject the entire row when any metadata field in that row is invalid |
| B | Keep the plate row and drop only the invalid metadata field or fields |
| C | Support both policies as configurable behavior |
| Short | Provide a different short answer (<=5 words) |

**User answer**: `A`

**Recorded decision**: Reject the entire row when any metadata field in that
row is invalid.

## Part II - Operator Workflows (UC-10 to UC-17)


**Feature**: `001-026-alpr-system`  
**Spec**: `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md`  
**Date**: `2026-03-12`  
**Scope**: `US-10` through `US-17` operator workflow clarification

### Summary

This file records the clarification decisions that were integrated into
`spec.md` for the operator workflow batch.

### Recorded Clarifications

- Story scope statements were added for each of `US-10` through `US-17` to
  make scope boundaries explicit.
- The operator app remains **Android-only** in this batch; iOS is out of
  scope.
- Single-tap scan start begins only after required prerequisites and local data
  are available.
- Continuous scan runs in a dedicated foreground hands-free mode.
- Poor capture quality during continuous scan triggers auto-pause with a
  reposition/resume prompt.
- For ambiguous characters, jurisdiction rules apply before confidence-based
  fallback.
- Recognition and matching in offline mode both execute on-device using local
  snapshot data with deferred sync.

### Outcome

These clarifications were recorded directly in the `## Clarifications` section
of `spec.md` and were used to remove ambiguity without expanding the validated
workflow scope beyond `UC-10` through `UC-17`.

## Part III - Local Enforcement and Compliance (UC-18 to UC-26)


**Feature**: `001-026-alpr-system`  
**Spec**: `Automated-License-Plate-Recognition/ALPR/specs/001-026-alpr-system/spec.md`  
**Date**: `2026-03-13`  
**Scope**: `UC-18` through `UC-26` local enforcement, reviewer access, and compliance clarification

### Summary

This file records the clarification decisions that were integrated into
`spec.md` for the remaining local-enforcement and compliance batch.

### Recorded Clarifications

#### Question 1

**Topic**: Local match rule for recognized plates in `UC-18`

**Recorded decision**: Match normalized canonical plate values using the same
jurisdiction-aware normalization rules for recognized plates and local registry
entries.

#### Question 2

**Topic**: Behavior when audit logging fails during an administrative action in
`UC-25`

**Recorded decision**: Allow the underlying administrative action to complete,
but explicitly mark that the event was not successfully audited.

#### Question 3

**Topic**: Handling incomplete evidence records across `UC-21` through `UC-23`

**Recorded decision**: Allow upload and reviewer access to incomplete
violation records, but clearly flag missing evidence rather than blocking the
record.

### Outcome

These clarifications were recorded directly in the `## Clarifications` section
of `spec.md` and were used to remove ambiguity without changing the validated
use-case scope.
