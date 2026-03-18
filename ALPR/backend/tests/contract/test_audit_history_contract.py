from io import BytesIO

from fastapi.testclient import TestClient

from api.dependencies.services import get_audit_service, get_registry_repository
from app import app

BASE_JURISDICTION = "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a"


def setup_function() -> None:
    get_registry_repository().reset_state()
    get_audit_service().clear()


def _seed_registry_version(client: TestClient) -> str:
    upload = client.post(
        "/registry/uploads",
        data={"jurisdictionId": BASE_JURISDICTION, "mode": "REPLACE"},
        files={
            "file": (
                "registry.csv",
                BytesIO(b"plate,permit_type,expiry,zone,notes\\nABC123,staff,2030-01-01,Z1,night\\n"),
                "text/csv",
            )
        },
    )
    upload_id = upload.json()["id"]
    commit = client.post(
        f"/registry/uploads/{upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )
    return commit.json()["registryVersionId"]


def _seed_audit_entries(client: TestClient) -> None:
    for _ in range(5):
        client.post(
            "/auth/login",
            json={"identifier": "admin@alpr.local", "password": "bad"},
        )


def test_audit_log_list_contract() -> None:
    client = TestClient(app)
    _seed_audit_entries(client)

    response = client.get("/audit-logs")

    assert response.status_code == 200
    payload = response.json()
    assert set(payload.keys()) == {"items", "page", "pageSize", "total"}
    assert isinstance(payload["items"], list)
    assert payload["total"] >= 1


def test_audit_log_detail_contract() -> None:
    client = TestClient(app)
    _seed_audit_entries(client)

    listing = client.get("/audit-logs").json()
    entry_id = listing["items"][0]["id"]

    response = client.get(f"/audit-logs/{entry_id}")

    assert response.status_code == 200
    payload = response.json()
    assert payload["id"] == entry_id
    assert "redactionApplied" in payload
    assert "createdAt" in payload


def test_registry_version_list_contract() -> None:
    client = TestClient(app)
    _seed_registry_version(client)

    response = client.get("/registry/versions")

    assert response.status_code == 200
    payload = response.json()
    assert set(payload.keys()) == {"items", "page", "pageSize", "total"}
    assert payload["total"] >= 1


def test_registry_version_detail_contract() -> None:
    client = TestClient(app)
    version_id = _seed_registry_version(client)

    response = client.get(f"/registry/versions/{version_id}")

    assert response.status_code == 200
    payload = response.json()
    assert payload["id"] == version_id
    assert "diff" in payload
    assert "redactionApplied" in payload
