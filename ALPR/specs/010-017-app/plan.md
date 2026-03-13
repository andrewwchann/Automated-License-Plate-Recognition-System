# Implementation Plan: US-10 to US-17 Operator Workflow Batch

**Branch**: `010-017-app` | **Date**: 2026-03-12 | **Spec**: `/Users/leodm/Documents/University/Year 5/ECE_493/Capstone/Automated-License-Plate-Recognition/ALPR/specs/010-017-app/spec.md`
**Input**: Feature specification from `/ALPR/specs/010-017-app/spec.md`

## Summary

Align US-10 through US-17 with canonical `UC-10..17` and `AT-10..17`, then define a concrete implementation design for Android operator workflows: app access/startup, hands-free scanning, stable recognition, ambiguity handling, on-device matching for offline operation, and cloud synchronization of registry/constraints.

## Technical Context

**Language/Version**: Kotlin (Android 10+) for mobile client; Python 3.11 for backend sync/data services  
**Primary Dependencies**: Android CameraX, on-device OCR/ALPR inference stack (TFLite/ML runtime), local SQLite/Room cache, FastAPI backend services  
**Storage**: On-device local snapshot store (registry + constraints), local queued event store, backend PostgreSQL  
**Testing**: Android instrumentation + unit tests, backend pytest, acceptance verification against `AT-10..17`, fixed perception fixtures, repeatable evaluation report with thresholded metrics  
**Target Platform**: Android operator devices; cloud backend services  
**Project Type**: Mobile app + backend service integration  
**Performance Goals**: Single-tap scan start <=2.0s P95; continuous foreground scanning with stable recognition; offline match decisions <=500ms P95 without network round-trip  
**Constraints**: Must preserve UC/AT-defined behavior; on-device operation when offline; no partial sync activation for registry/constraints datasets; deterministic tie-break behavior; atomic registry/constraints activation  
**Scale/Scope**: US-10..US-17 operator workflows, UC/AT conformance for 8 use cases

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Code quality: PASS. Planned components are separated by workflow domain (startup, scanning, recognition, matching, sync) to keep coupling low.
- Testing rigor: PASS. Plan explicitly traces to `AT-10..17` and includes unit/integration/acceptance validation paths.
- Testing rigor: PASS. Plan includes fixed perception fixtures, repeatable evaluation reporting, and thresholded metric checks for perception-affecting behavior.
- UX consistency: PASS. Operator-facing flows retain UC-defined terminology and failure messaging patterns.
- Repository context: PASS. Canonical `UC_Scenarios/UC-XX.md` and `AT/AT-XX.md` are the source context for this plan.
- Non-functional requirements: PASS. Performance/reliability/integrity constraints are stated in technical context and tested through acceptance suites.
- Non-functional requirements: PASS. Numeric latency targets, retry/backoff expectations, and local consistency protections are captured and testable.
- Governance: PASS. No constitutional exceptions required.

## Project Structure

### Documentation (this feature)

```text
ALPR/specs/010-017-app/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── mobile-scan-session-contract.md
│   └── cloud-sync-contract.md
└── tasks.md  # generated later by /speckit.tasks
```

### Source Code (repository root)

```text
ALPR/
├── backend/
│   ├── src/
│   └── tests/
└── mobile-app/              # to be introduced for operator workflows
    ├── app/src/main/
    ├── app/src/test/
    └── app/src/androidTest/
```

**Structure Decision**: Mobile + backend structure. Operator behavior in UC-10..17 requires Android runtime components (camera, foreground scanning, local cache) plus backend sync sources for registry/constraint snapshots.

## Phase 0: Research Output Summary

See `research.md` for decisions resolving technical choices for Android platform targeting, on-device matching, sync update atomicity, and acceptance-test-driven conformance.

## Phase 1: Design Output Summary

- Data model defined in `data-model.md`.
- Contracts defined in `contracts/mobile-scan-session-contract.md` and `contracts/cloud-sync-contract.md`.
- Validation and execution guidance in `quickstart.md`.

## Evaluation and Audit Requirements

- Perception-affecting changes MUST run against fixed image/video fixtures and
  produce repeatable evaluation outputs.
- Evaluation report MUST include dataset/model version identifiers and
  pass/fail thresholds for key metrics relevant to changed behavior.
- Decision-critical events MUST include sufficient metadata to reconstruct
  enforcement outcomes during audit and incident review.

## Post-Design Constitution Check

- Code quality: PASS (design boundaries are explicit).
- Testing rigor: PASS (direct traceability to `AT-10..17` retained).
- UX consistency: PASS (no behavior invented beyond UC flows).
- Repository context: PASS (UC/AT canon referenced in every artifact).
- Non-functional requirements: PASS (latency/continuity/offline consistency constraints covered).
- Non-functional requirements: PASS (numeric targets, retry policies, and consistency safeguards remain aligned with spec FR/NFR/SC targets).
- Governance: PASS (no exceptions introduced).

## Complexity Tracking

No constitutional violations or exception justifications required.
