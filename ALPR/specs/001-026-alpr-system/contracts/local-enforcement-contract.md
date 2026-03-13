# Contract: Local Matching, Violation Creation, Evidence, and Upload Flow

## Scope

Covers `UC-18` through `UC-22` at the operator mobile-app and upload boundary.

## Local Matching Contract (`UC-18`)

- Input: recognized plate text plus jurisdiction context from the active
  scanning workflow.
- Comparison rule:
  - Normalize the recognized plate and local registry entry using the same
    jurisdiction-aware canonical rules before comparison.
- Success outcomes:
  - Emit `authorized` when canonical value exists in the active local registry.
  - Emit `unauthorized` when canonical value is absent from the active local
    registry.
- Failure / unresolved outcomes:
  - Emit `unresolved` when the local registry is missing, unreadable, or
    corrupted.
  - Matching MUST NOT require network communication.

## Authorized Indication Contract (`UC-19`)

- Display rule:
  - Show clear authorized indication only for `authorized` outcomes.
- Negative guarantees:
  - No authorized indication for `unauthorized` or `unresolved` outcomes.
  - Matching-unavailable states MUST NOT be represented as authorized.

## Potential Violation Creation Contract (`UC-20`)

- Creation rule:
  - Create a potential violation record only for `unauthorized` outcomes.
- Negative guarantees:
  - Do not create a violation record for `authorized` or `unresolved` outcomes.
- Persistence rule:
  - Violation record must be stored locally before it can be queued or uploaded.
  - If local persistence fails, the record MUST NOT appear stored or uploaded.

## Evidence Capture Contract (`UC-21`)

- Required evidence fields:
  - plate crop image
  - scene image
  - timestamp
  - recognition confidence
- Conditional evidence field:
  - location, only when allowed and available
- Failure handling:
  - Missing evidence elements MUST be explicitly flagged.
  - Incorrect or cross-associated evidence is prohibited.
- Downstream rule:
  - Incomplete evidence does not block storage, upload, or reviewer access when
    the missing state remains explicit.

## Queue and Upload Contract (`UC-22`)

- Offline behavior:
  - Store locally persisted violations in queue when upload cannot complete.
- Online behavior:
  - Upload immediately when connectivity exists and backend acknowledgement is
    returned.
- Success boundary:
  - Only backend acknowledgement marks a violation as uploaded.
- Failure handling:
  - Interrupted upload returns the record to `pending` or `retrying`.
  - Backend rejection leaves the record `pending` or `failed`, never
    `uploaded`.
  - Connectivity restoration must trigger retry behavior for queued records.

## State Contract

- Valid violation lifecycle states:
  - `stored`
  - `queued`
  - `uploading`
  - `uploaded`
  - `failed`
- Valid queue states:
  - `pending`
  - `retrying`
  - `acknowledged`
  - `rejected`
  - `failed`
- Invalid state combinations:
  - `uploaded` without backend acknowledgement
  - `authorized` plus violation creation
  - `unresolved` plus violation creation
