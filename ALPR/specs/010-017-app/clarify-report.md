# Clarify Conversation

**Feature**: `010-017-app`  
**Spec**: `ALPR/specs/010-017-app/spec.md`  
**Date**: `2026-03-12`  
**Scope**: `US-10` through `US-17` operator workflow clarification

## Summary

This file records the clarification decisions that were integrated into
`spec.md` for the operator workflow batch.

## Recorded Clarifications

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

## Outcome

These clarifications were recorded directly in the `## Clarifications` section
of `spec.md` and were used to remove ambiguity without expanding the validated
workflow scope beyond `UC-10` through `UC-17`.
