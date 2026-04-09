from urllib.parse import parse_qs, urlparse

from fastapi.testclient import TestClient

from app import app


def test_empty_export_requires_confirmation() -> None:
    client = TestClient(app)

    response = client.post(
        "/exports",
        json={
            "exportType": "EVENTS",
            "format": "CSV",
            "filters": {"status": "DOES_NOT_EXIST"},
            "allowEmptyExport": False,
        },
    )

    assert response.status_code == 400
    assert "No records match" in response.json()["detail"]


def test_both_export_uses_separate_datasets_layout() -> None:
    client = TestClient(app)

    response = client.post(
        "/exports",
        json={
            "exportType": "BOTH",
            "format": "XLSX",
            "filters": {},
            "allowEmptyExport": True,
        },
    )

    assert response.status_code == 202
    assert response.json()["datasetLayout"] == "SEPARATE_DATASETS"


def test_redacted_columns_and_secure_download_flow() -> None:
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

    download_url = download.json()["downloadUrl"]
    parsed = urlparse(download_url)
    token = parse_qs(parsed.query)["token"][0]

    file_response = client.get(f"/exports/{export_id}/content", params={"token": token})
    assert file_response.status_code == 200
    assert b"location" in file_response.content
    assert b"REDACTED" in file_response.content


def test_unknown_export_returns_404() -> None:
    client = TestClient(app)

    response = client.get("/exports/not-found")

    assert response.status_code == 404
