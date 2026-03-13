# Clarify Conversation

**Feature**: `001-remaining-uc-at`  
**Spec**: `ALPR/specs/001-remaining-uc-at/spec.md`  
**Date**: `2026-03-13`  
**Scope**: `UC-18` through `UC-26` local enforcement, reviewer access, and compliance clarification

## Summary

This file records the clarification decisions that were integrated into
`spec.md` for the remaining local-enforcement and compliance batch.

## Recorded Clarifications

### Question 1

**Topic**: Local match rule for recognized plates in `UC-18`

**Recorded decision**: Match normalized canonical plate values using the same
jurisdiction-aware normalization rules for recognized plates and local registry
entries.

### Question 2

**Topic**: Behavior when audit logging fails during an administrative action in
`UC-25`

**Recorded decision**: Allow the underlying administrative action to complete,
but explicitly mark that the event was not successfully audited.

### Question 3

**Topic**: Handling incomplete evidence records across `UC-21` through `UC-23`

**Recorded decision**: Allow upload and reviewer access to incomplete
violation records, but clearly flag missing evidence rather than blocking the
record.

## Outcome

These clarifications were recorded directly in the `## Clarifications` section
of `spec.md` and were used to remove ambiguity without changing the validated
use-case scope.
