from io import BytesIO

from fastapi.testclient import TestClient

from api.dependencies.services import get_registry_repository
from app import app


def setup_function() -> None:
    get_registry_repository().reset_state()


def _upload(client: TestClient, csv_rows: bytes) -> dict:
    response = client.post(
        "/registry/uploads",
        data={
            "jurisdictionId": "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            "mode": "MERGE",
        },
        files={"file": ("upload.csv", BytesIO(csv_rows), "text/csv")},
    )
    assert response.status_code == 201
    return response.json()


def test_normalizes_case_whitespace_and_dashes() -> None:
    client = TestClient(app)
    upload = _upload(
        client,
        b"plate,permit_type,expiry,zone,notes\n ab-c 123 ,staff,2030-01-01,Z1,note\n",
    )

    row = upload["rowResults"][0]
    assert row["status"] == "ACCEPTED"
    assert row["rawPlate"] == "ab-c 123"
    assert row["normalizedPlate"] == "ABC123"
    assert row["normalizationChanged"] is True


def test_rejects_invalid_metadata_rows() -> None:
    client = TestClient(app)
    upload = _upload(
        client,
        b"plate,permit_type,expiry,zone,notes\nABC123,staff,2030/01/01,Z1,invalid expiry\n",
    )

    row = upload["rowResults"][0]
    assert row["status"] == "REJECTED"
    assert "Expiry date must use YYYY-MM-DD format" in row["rejectionReason"]


def test_resolves_duplicate_normalized_plates_with_last_occurrence() -> None:
    client = TestClient(app)
    upload = _upload(
        client,
        b"plate,permit_type,expiry,zone,notes\nabc123,staff,2030-01-01,Z1,first\nABC-123,visitor,2031-01-01,Z2,last\n",
    )

    assert upload["acceptedRows"] == 1
    assert upload["rejectedRows"] == 1
    assert "Resolved 1 duplicate rows using last occurrence" in upload["duplicateResolution"]

    commit = client.post(
        f"/registry/uploads/{upload['id']}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )
    assert commit.status_code == 200

    records = get_registry_repository().list_records("1ecde7a2-7f95-42e3-9cdb-0f590ffea28a")
    assert len(records) == 1
    assert records[0].normalized_plate == "ABC123"
    assert records[0].permit_type == "visitor"
