from io import BytesIO

from fastapi.testclient import TestClient

from app import app


def _seed_registry_records(client: TestClient) -> None:
    upload = client.post(
        "/registry/uploads",
        data={
            "jurisdictionId": "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            "mode": "REPLACE",
        },
        files={
            "file": (
                "registry.csv",
                BytesIO(b"plate,permit_type,expiry,zone,notes\nABC123,staff,2030-01-01,Z1,night\n"),
                "text/csv",
            )
        },
    )
    upload_id = upload.json()["id"]
    client.post(
        f"/registry/uploads/{upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )


def test_registry_record_list_contract() -> None:
    client = TestClient(app)
    _seed_registry_records(client)

    response = client.get("/registry/records")

    assert response.status_code == 200
    payload = response.json()
    assert set(payload.keys()) == {"items", "page", "pageSize", "total"}
    assert isinstance(payload["items"], list)
    assert payload["items"][0]["permitType"] == "staff"
    assert payload["items"][0]["expiryDate"] == "2030-01-01"
    assert payload["items"][0]["zone"] == "Z1"
    assert payload["items"][0]["notes"] == "night"


def test_registry_record_detail_contract() -> None:
    client = TestClient(app)
    _seed_registry_records(client)

    listing = client.get("/registry/records").json()
    record_id = listing["items"][0]["id"]

    response = client.get(f"/registry/records/{record_id}")

    assert response.status_code == 200
    payload = response.json()
    assert payload["id"] == record_id
    assert "normalizedPlate" in payload


def test_enforcement_record_list_contract() -> None:
    client = TestClient(app)

    response = client.get("/enforcement/records")

    assert response.status_code == 200
    payload = response.json()
    assert set(payload.keys()) == {"items", "page", "pageSize", "total"}


def test_enforcement_record_detail_contract() -> None:
    client = TestClient(app)

    listing = client.get("/enforcement/records").json()
    record_id = listing["items"][0]["id"]

    response = client.get(f"/enforcement/records/{record_id}")

    assert response.status_code == 200
    payload = response.json()
    assert payload["id"] == record_id
    assert "recordType" in payload


def test_jurisdiction_list_contract() -> None:
    client = TestClient(app)

    response = client.get("/jurisdictions")

    assert response.status_code == 200
    payload = response.json()
    assert "items" in payload
    assert isinstance(payload["items"], list)
    assert payload["items"][0]["status"] == "ACTIVE"


def test_registry_filter_options_contract() -> None:
    client = TestClient(app)
    _seed_registry_records(client)

    response = client.get("/registry/records/filter-options")

    assert response.status_code == 200
    payload = response.json()
    assert set(payload.keys()) == {"permitTypes", "zones"}
    assert "staff" in payload["permitTypes"]
    assert "Z1" in payload["zones"]
