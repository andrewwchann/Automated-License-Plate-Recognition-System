# Quickstart: Validate US-10 to US-17 (UC/AT Aligned)

## 1) Confirm Spec and Plan Inputs
- Spec: `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/spec.md`
- Plan: `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/plan.md`
- Canonical references:
  - `UC_Scenarios/UC-10.md` .. `UC-17.md`
  - `AT/AT-10.md` .. `AT-17.md`

## 2) Conformance Walkthrough by Use Case Group
- US-10: Validate Android access/install/launch/auth and extension failure paths.
- US-11..13: Validate single-tap startup, continuous foreground hands-free scanning, and auto detect/recognize flows.
- US-14..15: Validate stabilization and ambiguity-resolution behavior including unresolved/tie paths.
- US-16..17: Validate offline on-device matching, queued upload retry, and full/failed/partial sync handling.

## 3) Acceptance Validation
Execute acceptance suites as traceability source:
- `AT-10.1`..`AT-10.7`
- `AT-11.1`..`AT-11.5`
- `AT-12.1`..`AT-12.5`
- `AT-13.1`..`AT-13.5`
- `AT-14.1`..`AT-14.4`
- `AT-15.1`..`AT-15.5`
- `AT-16.1`..`AT-16.4`
- `AT-17.1`..`AT-17.4`

## 4) Evidence Checklist
- Record pass/fail outcome per AT case.
- Capture deviations from UC main/extension flows.
- Confirm no mixed-version sync activation for registry/constraints.
- Confirm offline decisions use local snapshots and queue upload events.

## 5) Exit Criteria
- All UC-10..17 core flows are represented in implementation tasks.
- All AT-10..17 acceptance paths are test-mapped.
- Constitution gates remain PASS after design.
