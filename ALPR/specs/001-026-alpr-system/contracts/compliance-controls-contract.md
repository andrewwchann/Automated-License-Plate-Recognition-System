# Contract: Encryption, Auditability, and Retention Controls

## Scope

Covers `UC-24`, `UC-25`, and `UC-26` for centralized compliance behavior over
violation, evidence, and administrative activity data.

## Encryption in Transit Contract (`UC-24`)

- Sensitive data transmitted between operator app, backend services, reviewer
  interface, and storage services MUST use encrypted transport.
- Unprotected transport attempts MUST be blocked or explicitly flagged.
- No insecure fallback is allowed after transport protection failure.

## Encryption at Rest Contract (`UC-24`)

- Sensitive local and centralized data MUST be protected from plaintext
  exposure at rest.
- If required storage protection is unavailable or misconfigured, the system
  MUST block or explicitly flag that state rather than silently storing
  plaintext data.

## Auditability Contract (`UC-25`)

- Auditable events include:
  - successful admin logins
  - failed login attempts subject to accountability review
  - successful administrative actions
  - failed administrative actions
- Audit entries MUST record:
  - actor
  - action or access event
  - outcome
  - target resource or event type
  - event time
- If audit recording fails during an administrative action:
  - the underlying action outcome may remain accurate
  - the event MUST be surfaced as not successfully audited
  - no fabricated or corrupted audit entry may be presented as valid history

## Retention and Minimization Contract (`UC-26`)

- Policy-defined retention actions are limited to:
  - `delete`
  - `archive`
- Expired data behavior:
  - remove from active operational access when retention threshold is reached
- In-policy data behavior:
  - preserve records that remain within the allowed retention window
- Minimization behavior:
  - retain only policy-permitted fields at write time and during later storage
- Failure behavior:
  - failed retention runs must not partially delete or silently corrupt records
  - excess unauthorized fields must not remain in persistent storage
