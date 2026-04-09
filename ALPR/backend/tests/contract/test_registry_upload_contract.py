from io import BytesIO

from fastapi.testclient import TestClient

from app import app


def _csv_payload() -> bytes:
    return (
        b"plate,permit_type,expiry,zone,notes\n"
        b"abc123,staff,2030-01-01,A1,night shift\n"
        b" ,visitor,2030-01-02,A2,missing plate\n"
    )


def test_create_registry_upload_contract_shape() -> None:
    client = TestClient(app)

    response = client.post(
        "/registry/uploads",
        data={
            "jurisdictionId": "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            "mode": "REPLACE",
        },
        files={"file": ("upload.csv", BytesIO(_csv_payload()), "text/csv")},
    )

    assert response.status_code == 201
    payload = response.json()
    assert payload["mode"] == "REPLACE"
    assert payload["status"] == "REVIEW_READY"
    assert payload["totalRows"] == 2
    assert payload["acceptedRows"] == 1
    assert payload["rejectedRows"] == 1
    assert isinstance(payload["rowResults"], list)
    first_row = payload["rowResults"][0]
    assert first_row["permitType"] == "staff"
    assert first_row["expiryDate"] == "2030-01-01"
    assert first_row["zone"] == "A1"
    assert first_row["notes"] == "night shift"


def test_get_registry_upload_by_id_contract_shape() -> None:
    client = TestClient(app)

    create_response = client.post(
        "/registry/uploads",
        data={
            "jurisdictionId": "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            "mode": "MERGE",
        },
        files={"file": ("upload.csv", BytesIO(_csv_payload()), "text/csv")},
    )
    upload_id = create_response.json()["id"]

    response = client.get(f"/registry/uploads/{upload_id}")

    assert response.status_code == 200
    payload = response.json()
    assert payload["id"] == upload_id
    assert payload["jurisdictionId"] == "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a"


def test_commit_registry_upload_contract_shape() -> None:
    client = TestClient(app)

    create_response = client.post(
        "/registry/uploads",
        data={
            "jurisdictionId": "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            "mode": "MERGE",
        },
        files={"file": ("upload.csv", BytesIO(_csv_payload()), "text/csv")},
    )
    upload_id = create_response.json()["id"]

    response = client.post(
        f"/registry/uploads/{upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["decision"] == "COMMIT_ACCEPTED_ROWS"
    assert payload["status"] == "COMMITTED"
    assert payload["registryVersionId"] is not None
