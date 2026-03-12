# Contract: Cloud Synchronization for Registry and Constraints (US-17)

## Scope
Defines synchronization behavior between mobile client and cloud backend for:
- Authorized plate registry dataset
- Jurisdiction constraints dataset

## Sync Trigger Contract
- Allowed triggers:
  - App launch
  - Manual operator sync request

## Retrieval Contract
- Client requests both datasets in same sync transaction.
- Backend returns versioned dataset payloads (or error states) independently.

## Apply Contract
- Local activation rule:
  - Activate new local data only when both datasets are fetched successfully
    and validated.
- Partial/failure rule:
  - Do not apply partial update if one dataset fails.
  - Preserve last known consistent local snapshots.

## Failure Contract
- Offline failure:
  - Sync status MUST be `failed_offline`.
  - Existing local datasets remain active and unchanged.
- Backend service failure:
  - Sync status MUST be `failed_backend`.
  - Existing local datasets remain active and unchanged.
- Partial retrieval or compatibility failure:
  - Sync status MUST be `failed_partial`.
  - Existing local datasets remain active and unchanged.
- Operator can continue using existing local data for on-device workflows.

## Sync Status Contract

- Sync outcomes MUST be one of:
  - `success`
  - `failed_offline`
  - `failed_backend`
  - `failed_partial`
- Only `success` permits local activation of new snapshots.
- For all non-`success` outcomes, local active snapshot versions/hashes MUST NOT
  change.

## Compatibility Contract

- Retrieved registry and constraints snapshots MUST pass compatibility validation
  as a version/hash pair before activation.
- If compatibility fails, status MUST be `failed_partial` and previous local
  snapshot pair remains active.

## Retry Contract

- Repeated failed sync attempts MUST use bounded exponential backoff with
  deterministic retry caps.
- Retry behavior MUST NOT alter active local snapshot consistency.

## Consistency Contract
- Enforcement decisions must always reference one consistent pair of:
  - `registry_snapshot_version`
  - `constraint_snapshot_version`
- Mixed-version active data is prohibited.
