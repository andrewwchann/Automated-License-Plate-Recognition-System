from __future__ import annotations

from collections.abc import Mapping

HEADER_ALIASES: dict[str, set[str]] = {
    "plate": {"plate", "plate number", "license plate", "licence plate", "plate_string"},
    "permit_type": {"permit_type", "permit type"},
    "expiry": {"expiry", "expiry date", "expires", "expiration", "expiry_date"},
    "zone": {"zone", "lot", "lot/zone", "lot_zone"},
    "notes": {"notes", "note", "comment"},
}

_REVERSE_ALIAS: dict[str, str] = {
    alias.lower(): canonical for canonical, aliases in HEADER_ALIASES.items() for alias in aliases
}


def normalize_row_headers(row: Mapping[str, str]) -> dict[str, str]:
    normalized: dict[str, str] = {}
    for key, value in row.items():
        cleaned_key = key.strip().lower()
        canonical_key = _REVERSE_ALIAS.get(cleaned_key, cleaned_key)
        normalized[canonical_key] = value
    return normalized
