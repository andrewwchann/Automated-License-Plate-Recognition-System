# Quickstart: Validate UC-18 to UC-26 (UC/AT Aligned)

## 1) Confirm Spec and Plan Inputs

- Spec: `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/001-remaining-uc-at/spec.md`
- Plan: `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/001-remaining-uc-at/plan.md`
- Canonical references:
  - `UC_Scenarios/UC-18.md` .. `UC-26.md`
  - `AT/AT-18.md` .. `AT-26.md`

## 2) Conformance Walkthrough by Use Case Group

- `UC-18..20`: Validate local matching, authorized indication, and
  unauthorized-only violation creation.
- `UC-21..22`: Validate evidence capture, incomplete-evidence flagging, local
  queueing, upload acknowledgement, and interrupted/rejected upload handling.
- `UC-23`: Validate reviewer authentication, authorization, violation retrieval,
  incomplete-evidence visibility, and empty/error states.
- `UC-24..26`: Validate encrypted transport/storage, auditable admin activity,
  and retention/minimization enforcement outcomes.

## 3) Acceptance Validation

Execute acceptance suites as traceability source:

- `AT-18.1` .. `AT-18.5`
- `AT-19.1` .. `AT-19.3`
- `AT-20.1` .. `AT-20.4`
- `AT-21.1` .. `AT-21.7`
- `AT-22.1` .. `AT-22.6`
- `AT-23.1` .. `AT-23.6`
- `AT-24.1` .. `AT-24.8`
- `AT-25.1` .. `AT-25.5`
- `AT-26.1` .. `AT-26.6`

## 4) Evidence Checklist

- Record pass/fail outcome per AT case.
- Confirm local matching uses the canonical normalized plate value.
- Confirm unresolved registry states do not emit false authorized or violation
  outcomes.
- Confirm incomplete evidence remains explicit during storage, upload, and
  reviewer display.
- Confirm upload success is represented only after backend acknowledgement.
- Confirm reviewer denial and retrieval errors do not leak stale or unrelated
  data.
- Confirm encrypted transport/storage, audit failure surfacing, and retention
  enforcement behaviors match the contracts.

## 5) Exit Criteria

- All `UC-18..26` core and extension flows are represented in implementation
  tasks.
- All `AT-18..26` acceptance paths are test-mapped.
- Constitution gates remain PASS after design.
- Operator, reviewer, and compliance states remain traceable without unbacked
  behavioral drift.
