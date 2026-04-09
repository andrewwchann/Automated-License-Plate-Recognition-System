from io import BytesIO

from fastapi.testclient import TestClient

from app import app


def test_registry_validation_contract_includes_normalization_and_rejection_fields() -> None:
    client = TestClient(app)

    response = client.post(
        "/registry/uploads",
        data={
            "jurisdictionId": "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            "mode": "MERGE",
        },
        files={
            "file": (
                "upload.csv",
                BytesIO(
                    b"plate,permit_type,expiry,zone,notes\nabc-123,staff,2030-01-01,A1,normalized\nxyz999,visitor,2030/01/02,B1,bad expiry\n"
                ),
                "text/csv",
            )
        },
    )

    assert response.status_code == 201
    payload = response.json()
    assert payload["totalRows"] == 2
    assert payload["acceptedRows"] == 1
    assert payload["rejectedRows"] == 1

    accepted = next(row for row in payload["rowResults"] if row["status"] == "ACCEPTED")
    rejected = next(row for row in payload["rowResults"] if row["status"] == "REJECTED")

    assert accepted["normalizedPlate"] == "ABC123"
    assert accepted["normalizationChanged"] is True
    assert accepted["normalizedBefore"] == "abc-123"
    assert accepted["normalizedAfter"] == "ABC123"

    assert "Expiry date must use YYYY-MM-DD format" in rejected["rejectionReason"]
