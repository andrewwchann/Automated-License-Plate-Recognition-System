from io import BytesIO

from fastapi.testclient import TestClient

from api.dependencies.services import get_registry_repository, get_registry_upload_service
from app import app


def _csv(rows: list[str]) -> bytes:
    return ("plate,permit_type,expiry,zone,notes\n" + "\n".join(rows) + "\n").encode("utf-8")


def setup_function() -> None:
    get_registry_repository().reset_state()
    get_registry_upload_service().reset_state()


def _create_upload(client: TestClient, mode: str, rows: list[str]) -> str:
    response = client.post(
        "/registry/uploads",
        data={"jurisdictionId": "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a", "mode": mode},
        files={"file": ("plates.csv", BytesIO(_csv(rows)), "text/csv")},
    )
    assert response.status_code == 201
    return response.json()["id"]


def test_replace_commit_replaces_existing_registry_records() -> None:
    client = TestClient(app)

    first_upload_id = _create_upload(client, "REPLACE", ["ABC123,staff,2030-01-01,Z1,first"])
    commit_first = client.post(
        f"/registry/uploads/{first_upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )
    assert commit_first.status_code == 200

    second_upload_id = _create_upload(client, "REPLACE", ["XYZ999,visitor,2030-01-02,Z2,second"])
    commit_second = client.post(
        f"/registry/uploads/{second_upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )
    assert commit_second.status_code == 200

    records = get_registry_repository().list_records("1ecde7a2-7f95-42e3-9cdb-0f590ffea28a")
    assert len(records) == 1
    assert records[0].normalized_plate == "XYZ999"


def test_merge_commit_appends_without_removing_existing_records() -> None:
    client = TestClient(app)

    replace_upload_id = _create_upload(client, "REPLACE", ["AAA111,staff,2030-01-01,Z1,base"])
    client.post(
        f"/registry/uploads/{replace_upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )

    merge_upload_id = _create_upload(client, "MERGE", ["BBB222,visitor,2030-01-02,Z2,new"])
    commit_merge = client.post(
        f"/registry/uploads/{merge_upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )

    assert commit_merge.status_code == 200
    records = get_registry_repository().list_records("1ecde7a2-7f95-42e3-9cdb-0f590ffea28a")
    assert {record.normalized_plate for record in records} == {"AAA111", "BBB222"}


def test_cancel_commit_marks_upload_cancelled() -> None:
    client = TestClient(app)

    upload_id = _create_upload(client, "MERGE", ["CCC333,staff,2030-01-03,Z3,cancel"])
    cancel_response = client.post(
        f"/registry/uploads/{upload_id}/commit",
        json={"decision": "CANCEL"},
    )

    assert cancel_response.status_code == 200
    assert cancel_response.json()["status"] == "CANCELLED"


def test_commit_fails_when_no_rows_are_accepted() -> None:
    client = TestClient(app)

    upload_id = _create_upload(client, "MERGE", ["  ,staff,2030-01-01,Z4,invalid"])
    commit_response = client.post(
        f"/registry/uploads/{upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )

    assert commit_response.status_code == 409
    assert commit_response.json()["status"] == "FAILED"


def test_unknown_status_recovery_path_returns_409() -> None:
    client = TestClient(app)

    upload_id = _create_upload(client, "MERGE", ["DDD444,staff,2030-01-01,Z5,unknown"])
    repository = get_registry_repository()
    upload = repository.get_upload(upload_id)
    assert upload is not None
    upload.status = "UNKNOWN"
    repository.save_upload(upload)

    commit_response = client.post(
        f"/registry/uploads/{upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )

    assert commit_response.status_code == 409
    assert commit_response.json()["status"] == "UNKNOWN"


def test_finalized_upload_cannot_be_committed_twice() -> None:
    client = TestClient(app)

    upload_id = _create_upload(client, "MERGE", ["EEE555,staff,2030-01-01,Z1,first"])
    first_commit = client.post(
        f"/registry/uploads/{upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )
    assert first_commit.status_code == 200

    second_commit = client.post(
        f"/registry/uploads/{upload_id}/commit",
        json={"decision": "COMMIT_ACCEPTED_ROWS"},
    )

    assert second_commit.status_code == 409
    assert second_commit.json()["status"] == "FAILED"
    assert "finalized" in second_commit.json()["message"]
