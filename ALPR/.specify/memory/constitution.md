<!--
Sync Impact Report
- Version change: 1.0.1 -> 1.0.2
- Modified principles: None
- Added sections: None
- Removed sections: None
- Templates requiring updates:
  - ALPR/.specify/templates/plan-template.md
  - ALPR/.specify/templates/spec-template.md
  - ALPR/.specify/templates/tasks-template.md
  - ALPR/.specify/templates/constitution-template.md (already aligned)
  - ALPR/.codex/prompts/speckit.specify.md
  - ALPR/.specify/templates/commands/*.md (directory absent; no update needed)
  - Runtime guidance docs under ALPR (README.md, docs/quickstart.md, AGENTS.md not present)
- Follow-up TODOs: None
-->
# Automated License Plate Recognition (ALPR) Constitution

## Core Principles

### Quality-First Engineering
All production code MUST be readable, modular, and reviewable. Changes MUST
prioritize clarity over cleverness, avoid hidden coupling, and include
self-explanatory naming. Refactors are REQUIRED when complexity obscures
correctness or maintainability.
Rationale: High-accuracy perception systems are brittle under unclear code.

### Tested Perception Pipelines (NON-NEGOTIABLE)
Every change that affects image/video processing or model behavior MUST include
reliable tests and evaluation evidence. Required coverage includes unit tests for
pre/post-processing, integration tests for end-to-end pipelines, and regression
tests using fixed image/video fixtures. Dataset and model versions MUST be
recorded, evaluation scripts MUST be repeatable, and key metrics (e.g.,
precision/recall) MUST be reported with pass/fail thresholds defined in the
feature spec. No model or threshold change may ship without a passing evaluation
report.
Rationale: Perception regressions are hard to detect without disciplined testing.

### Consistent User Experience
User-facing flows MUST be consistent in terminology, error messaging, and
interaction patterns across CLI/UI/API surfaces. Changes that alter user flow
MUST include updated documentation and backward-compatibility notes when
applicable. Usability issues that block core workflows are release blockers.
Rationale: ALPR systems are operational tools; operator trust depends on
predictable behavior.

### Performance & Reliability Budgets
Each feature MUST define measurable latency and reliability targets and meet
those targets in tests. Real-time or near-real-time paths MUST specify frame
handling behavior (e.g., drop policy, buffering limits). Degradation modes MUST
be explicit and observable rather than silent.
Rationale: Speed and uptime are primary value drivers for ALPR deployments.

### Integrity & Auditability
Data and model inputs/outputs MUST be validated, versioned, and traceable.
Changes MUST preserve data integrity and avoid silent corruption or loss.
Operational logs MUST be sufficient to reconstruct decisions for audits and
incident response.
Rationale: Compliance and accountability require provable system behavior.

## Quality & Non-Functional Requirements

- Each feature spec MUST include performance targets (e.g., p95 latency,
  throughput) and a test plan that validates them.
- Reliability targets MUST be explicit (e.g., error rate, retry behavior), with
  monitoring/alerting plans for production.
- Integrity requirements MUST define validation rules, data retention, and
  provenance tracking for model inputs/outputs.
- Ease-of-use requirements MUST define user success criteria (task completion,
  error recovery) and documentation updates.

## Development Workflow & Review Gates

- All changes MUST be backed by a spec, plan, and tasks list aligned with this
  constitution.
- Code review MUST verify compliance with each principle and record exceptions
  (if any) with rationale and mitigation.
- Speckit and all future planning/specification work MUST treat
  `UC_Scenarios/UC-XX.md` as the canonical repository location for use case
  documentation, where `XX` is the zero-padded use case identifier.
- Speckit and all future planning/specification work MUST treat `AT/AT-XX.md`
  as the canonical repository location for acceptance test documentation, using
  the same zero-padded `XX` identifier as the corresponding use case.
- Features that reference existing user workflows MUST consult the relevant
  `UC-XX.md` and `AT-XX.md` files as source context before adding new scenarios
  or acceptance criteria.
- Perception/model changes MUST attach an evaluation report and test artifacts.
- UX changes MUST include updated copy, screenshots (if UI), and migration notes
  when flows change.
- Releases MUST include a performance/reliability check and rollback plan for
  high-risk changes.

## Governance

- This constitution supersedes local conventions, templates, and ad-hoc
  practices. If a conflict exists, this document wins.
- Amendments require: proposed change, impact analysis, updated templates, and
  an explicit version bump following semantic versioning.
- Versioning policy: MAJOR for removals or incompatible redefinitions of
  principles; MINOR for new principles/sections or material expansions; PATCH
  for clarifications or wording fixes.
- Compliance review: every PR MUST include a Constitution Check section
  confirming adherence or documenting approved exceptions. Exceptions MUST be
  time-bound and revisited within one release cycle.

**Version**: 1.0.2 | **Ratified**: 2026-03-09 | **Last Amended**: 2026-03-11
