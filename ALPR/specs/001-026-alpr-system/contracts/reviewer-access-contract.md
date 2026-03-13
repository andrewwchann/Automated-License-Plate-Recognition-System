# Contract: Reviewer Access to Uploaded Violations

## Scope

Covers `UC-23` reviewer-facing access to uploaded violation records and their
supporting evidence.

## Authentication Contract

- Reviewer must authenticate before any uploaded violation data is retrieved.
- Invalid credentials deny access and return no violation data.

## Authorization Contract

- Only authorized reviewer roles may access uploaded violation records.
- Authenticated non-reviewer identities must be denied access.

## Retrieval Contract

- Successful retrieval returns:
  - violation record details
  - all available supporting evidence
  - explicit evidence-completeness state
- Empty dataset behavior:
  - return an empty-state response rather than a fabricated record list
- Retrieval failure behavior:
  - return a failure state without stale, partial, or unrelated record data

## Evidence Presentation Contract

- Available evidence may include:
  - plate crop image
  - scene image
  - timestamp
  - recognition confidence
  - location, if previously recorded
- Incomplete evidence behavior:
  - missing elements MUST be explicitly identified
  - incomplete records MUST NOT be presented as complete

## Security and Privacy Contract

- Unauthorized access attempts must not expose violation metadata or evidence.
- Returned evidence visibility must remain consistent with the stored
  completeness and policy state.
