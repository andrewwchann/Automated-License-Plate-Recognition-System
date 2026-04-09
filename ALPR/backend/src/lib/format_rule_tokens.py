from __future__ import annotations

ALLOWED_RAW_PLATE_TOKENS = set("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -")


def unsupported_plate_tokens(raw_plate: str) -> set[str]:
    return {char for char in raw_plate.upper() if char not in ALLOWED_RAW_PLATE_TOKENS}
