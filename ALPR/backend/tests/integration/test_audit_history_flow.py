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


def test_audit_history_filters_and_detail_auditing() -> None:
    client = TestClient(app)
    _seed_audit_entries(client)

    listing = client.get("/audit-logs", params={"actionType": "AUTH_SUSPICIOUS_THRESHOLD"})

    assert listing.status_code == 200
    payload = listing.json()
    assert payload["total"] >= 1
    entry_id = payload["items"][0]["id"]

    detail = client.get(f"/audit-logs/{entry_id}")
    assert detail.status_code == 200
    detail_payload = detail.json()
    assert detail_payload["redactionApplied"] is True
    assert detail_payload["after"].get("identifier") == "[REDACTED]"

    events = get_audit_service().list_events()
    assert any(event.action_type == "AUDIT_LOG_DETAIL_VIEWED" for event in events)


def test_registry_version_history_redaction_and_detail_auditing() -> None:
    client = TestClient(app)
    version_id = _seed_registry_version(client)

    listing = client.get("/registry/versions", params={"jurisdictionId": BASE_JURISDICTION})

    assert listing.status_code == 200
    payload = listing.json()
    assert payload["total"] >= 1

    detail = client.get(f"/registry/versions/{version_id}")
    assert detail.status_code == 200
    detail_payload = detail.json()
    assert detail_payload["redactionApplied"] is True
    assert detail_payload["metadata"]["sourceFileName"] == "[REDACTED]"

    events = get_audit_service().list_events()
    assert any(event.action_type == "REGISTRY_VERSION_DETAIL_VIEWED" for event in events)


def test_invalid_filter_keeps_last_valid_results_on_retry() -> None:
    client = TestClient(app)
    _seed_audit_entries(client)

    valid = client.get("/audit-logs", params={"actionType": "AUTH_SUSPICIOUS_THRESHOLD"})
    assert valid.status_code == 200
    assert valid.json()["total"] >= 1

    invalid = client.get("/audit-logs", params={"dateFrom": "not-a-date"})
    assert invalid.status_code == 400
    assert "detail" in invalid.json()

    retry = client.get("/audit-logs", params={"actionType": "AUTH_SUSPICIOUS_THRESHOLD"})
    assert retry.status_code == 200
    assert retry.json()["total"] >= 1
