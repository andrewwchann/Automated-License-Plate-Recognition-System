from io import BytesIO

from fastapi.testclient import TestClient

from api.dependencies.services import get_audit_service, get_registry_repository
from app import app


def setup_function() -> None:
    get_registry_repository().reset_state()
    get_audit_service().clear()


def _seed_registry(client: TestClient) -> None:
    upload = client.post(
        "/registry/uploads",
        data={
            "jurisdictionId": "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            "mode": "REPLACE",
        },
        files={
            "file": (
                "registry.csv",
                BytesIO(
                    b"plate,permit_type,expiry,zone,notes\nAAA111,staff,2030-01-01,A1,one\nBBB222,visitor,2030-01-02,B2,two\n"
                ),
                "text/csv",
            )
        },
    )
    upload_id = upload.json()["id"]
    client.post(
        f"/registry/uploads/{upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )


def test_registry_filtering_and_pagination() -> None:
    client = TestClient(app)
    _seed_registry(client)

    filtered = client.get("/registry/records", params={"search": "AAA", "page": 1, "pageSize": 1})

    assert filtered.status_code == 200
    payload = filtered.json()
    assert payload["total"] >= 1
    assert len(payload["items"]) == 1
    assert payload["items"][0]["normalizedPlate"] == "AAA111"

    filtered_by_columns = client.get(
        "/registry/records",
        params={"permitType": "staff", "zone": "A1", "notes": "one"},
    )
    assert filtered_by_columns.status_code == 200
    column_payload = filtered_by_columns.json()
    assert len(column_payload["items"]) == 1
    assert column_payload["items"][0]["normalizedPlate"] == "AAA111"

    sorted_by_expiry = client.get(
        "/registry/records",
        params={"sortBy": "expiryDate", "sortDirection": "ASC"},
    )
    assert sorted_by_expiry.status_code == 200
    sorted_items = sorted_by_expiry.json()["items"]
    assert len(sorted_items) >= 2
    assert sorted_items[0]["normalizedPlate"] == "AAA111"


def test_registry_record_not_found_returns_404() -> None:
    client = TestClient(app)

    response = client.get("/registry/records/missing-id")

    assert response.status_code == 404


def test_enforcement_filters_and_detail_view_audit() -> None:
    client = TestClient(app)

    listing = client.get(
        "/enforcement/records",
        params={"recordType": "POTENTIAL_VIOLATION", "page": 1, "pageSize": 10},
    )
    assert listing.status_code == 200
    items = listing.json()["items"]
    assert items

    record_id = items[0]["id"]
    detail = client.get(f"/enforcement/records/{record_id}")

    assert detail.status_code == 200
    assert detail.json()["id"] == record_id

    events = get_audit_service().list_events()
    assert any(event.action_type == "RECORD_DETAIL_VIEWED" for event in events)


def test_enforcement_detail_not_found_returns_404() -> None:
    client = TestClient(app)

    response = client.get("/enforcement/records/missing-id")

    assert response.status_code == 404
