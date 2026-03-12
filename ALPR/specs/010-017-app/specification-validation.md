# Specification Validation: US-10 to US-17

**Target Spec**: `specs/010-017-app/spec.md`  
**Validated Against**: `UC_Scenarios/UC-10.md` … `UC-17.md`, `AT/AT-10.md` … `AT-17.md`  
**Date**: 2026-03-12

## 10

- **Use Case Source**: `UC-10` (Android access/install/launch/auth + extensions 2a, 3a, 3b, 4a, 7a)
- **Flow Congruence Check**:
  - Main success flow reflected in User Story 1, Story Scope Summary (US-10), and Story-Specific `US-10` section.
  - Extension conditions (install policy block, compatibility failures, permission denial, auth failure) reflected in Edge Cases and FR-002..FR-004.
- **Functional Requirement Congruence**:
  - `FR-001..FR-004` map to UC-10 core flow and extensions.
- **Result**: Congruent to UC-10 flows and AT-10 coverage intent.

## 11

- **Use Case Source**: `UC-11` (single-tap start + extensions 2a, 3a, 4a)
- **Flow Congruence Check**:
  - Single-tap start, camera activation, pipeline initialization represented in User Story 2 and Story-Specific `US-11`.
  - Permission/camera/engine startup failure paths represented in Edge Cases and FR-005..FR-007.
- **Functional Requirement Congruence**:
  - `FR-005..FR-007` align to main and extension flows from UC-11.
- **Result**: Congruent to UC-11 flows and AT-11 traceability.

## 12

- **Use Case Source**: `UC-12` (continuous hands-free walking operation + 3a/3b/5a/3c)
- **Flow Congruence Check**:
  - Continuous foreground hands-free processing represented in User Story 2 and Story-Specific `US-12`.
  - Lag/thermal/no-plate/background extensions represented in Edge Cases and FR-008..FR-011.
- **Functional Requirement Congruence**:
  - `FR-008..FR-011` map to UC-12 main and extension behaviors.
- **Result**: Congruent to UC-12 flows and AT-12 traceability.

## 13

- **Use Case Source**: `UC-13` (automatic detect/recognize from live feed + 3a/5a/4a/2a)
- **Flow Congruence Check**:
  - Automatic detection/recognition without manual aiming represented in User Story 2 and Story-Specific `US-13`.
  - Not-detected, recognition-failure, tracking-lost, and multi-plate paths represented in Edge Cases and FR-012..FR-014.
- **Functional Requirement Congruence**:
  - `FR-012..FR-014` align to UC-13 main and extensions.
- **Result**: Congruent to UC-13 flows and AT-13 traceability.

## 14

- **Use Case Source**: `UC-14` (stable recognition while walking + 3a/4a/4b)
- **Flow Congruence Check**:
  - Multi-frame tracking/stabilization and stable output represented in User Story 3 and Story-Specific `US-14`.
  - Unstable tracking and insufficient stabilization window handling represented in Edge Cases and FR-015..FR-016.
- **Functional Requirement Congruence**:
  - `FR-015..FR-016` align to UC-14 core/extension behavior.
- **Result**: Congruent to UC-14 flows and AT-14 traceability.

## 15

- **Use Case Source**: `UC-15` (ambiguity resolution with confidence + jurisdiction constraints + 3a/5a/5b/6a)
- **Flow Congruence Check**:
  - Constraint+confidence resolution represented in User Story 3 and Story-Specific `US-15`.
  - Missing rules fallback, unresolved outputs, and tie-break behavior represented in Edge Cases and FR-017..FR-020.
- **Functional Requirement Congruence**:
  - `FR-017..FR-020` align to UC-15 main and extension flows.
- **Result**: Congruent to UC-15 flows and AT-15 traceability.

## 16

- **Use Case Source**: `UC-16` (on-device recognition/matching offline + 4a/4b/8a)
- **Flow Congruence Check**:
  - On-device recognition+matching and deferred upload represented in User Story 4 and Story-Specific `US-16`.
  - Offline continuity, missing local registry, and retry behavior represented in Edge Cases and FR-021..FR-024.
- **Functional Requirement Congruence**:
  - `FR-021..FR-024` align to UC-16 main and extension flows.
- **Result**: Congruent to UC-16 flows and AT-16 traceability.

## 17

- **Use Case Source**: `UC-17` (sync registry/constraints + 2a/3a/5a)
- **Flow Congruence Check**:
  - Full sync update behavior represented in User Story 4 and Story-Specific `US-17`.
  - Offline/backend/partial retrieval failure handling represented in Edge Cases and FR-025..FR-028.
- **Functional Requirement Congruence**:
  - `FR-025..FR-028` align to UC-17 main and extension flows.
- **Result**: Congruent to UC-17 flows and AT-17 traceability.
