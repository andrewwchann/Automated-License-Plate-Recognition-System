from __future__ import annotations

from dataclasses import dataclass
from datetime import date

from lib.format_rule_tokens import unsupported_plate_tokens


@dataclass(slots=True)
class PlateValidationResult:
    normalized_plate: str | None
    rejection_reason: str | None


class PlateNormalizationService:
    def normalize_plate(self, raw_plate: str) -> PlateValidationResult:
        stripped_plate = raw_plate.strip()
        if not stripped_plate:
            return PlateValidationResult(
                normalized_plate=None,
                rejection_reason="Plate value is required",
            )

        invalid_tokens = unsupported_plate_tokens(stripped_plate)
        if invalid_tokens:
            return PlateValidationResult(
                normalized_plate=None,
                rejection_reason=(
                    "Plate contains unsupported characters: "
                    + ", ".join(sorted(invalid_tokens))
                ),
            )

        normalized_plate = "".join(
            char for char in stripped_plate.upper() if char.isalnum()
        )
        if not normalized_plate:
            return PlateValidationResult(
                normalized_plate=None,
                rejection_reason="Plate value is required",
            )

        return PlateValidationResult(normalized_plate=normalized_plate, rejection_reason=None)

    def validate_expiry(self, expiry: str | None) -> str | None:
        if not expiry:
            return None
        try:
            date.fromisoformat(expiry)
        except ValueError:
            return "Expiry date must use YYYY-MM-DD format"
        return None
