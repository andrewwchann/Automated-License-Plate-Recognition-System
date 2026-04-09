from fastapi.testclient import TestClient

from app import app


def test_create_export_contract() -> None:
    client = TestClient(app)

    response = client.post(
        "/exports",
        json={
            "exportType": "EVENTS",
            "format": "CSV",
            "filters": {},
            "allowEmptyExport": True,
        },
    )

    assert response.status_code == 202
    payload = response.json()
    assert set(payload.keys()) == {
        "id",
        "exportType",
        "format",
        "status",
        "createdAt",
        "readyAt",
        "expiresAt",
        "failureReason",
        "datasetLayout",
    }


def test_list_and_get_export_contract() -> None:
    client = TestClient(app)

    created = client.post(
        "/exports",
        json={
            "exportType": "VIOLATIONS",
            "format": "XLSX",
            "filters": {},
            "allowEmptyExport": True,
        },
    )
    export_id = created.json()["id"]

    listing = client.get("/exports")
    assert listing.status_code == 200
    assert "exports" in listing.json()

    detail = client.get(f"/exports/{export_id}")
    assert detail.status_code == 200
    assert detail.json()["id"] == export_id


def test_export_download_contract() -> None:
    client = TestClient(app)

    created = client.post(
        "/exports",
        json={
            "exportType": "EVENTS",
            "format": "CSV",
            "filters": {},
            "allowEmptyExport": True,
        },
    )
    export_id = created.json()["id"]

    download = client.get(f"/exports/{export_id}/download")

    assert download.status_code == 200
    payload = download.json()
    assert set(payload.keys()) == {"downloadUrl", "expiresAt"}
