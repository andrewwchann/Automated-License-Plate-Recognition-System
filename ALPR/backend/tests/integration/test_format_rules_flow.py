from fastapi.testclient import TestClient

from api.dependencies.services import get_constraint_rule_service, get_format_rule_service
from app import app


def setup_function() -> None:
    get_constraint_rule_service().reset_state()
    get_format_rule_service().reset_state()


def test_valid_format_rule_save_sets_pending_sync() -> None:
    client = TestClient(app)

    response = client.put(
        "/jurisdictions/1ecde7a2-7f95-42e3-9cdb-0f590ffea28a/format-rules",
        json={"minLength": 6, "maxLength": 7, "patterns": ["LLDDDD", "LLLDDDD"]},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["syncStatus"] == "PENDING_SYNC"
    assert payload["version"] >= 1


def test_empty_pattern_list_is_allowed() -> None:
    client = TestClient(app)

    response = client.put(
        "/jurisdictions/1ecde7a2-7f95-42e3-9cdb-0f590ffea28a/format-rules",
        json={"minLength": 6, "maxLength": 7, "patterns": []},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["patterns"] == []
    assert payload["syncStatus"] == "PENDING_SYNC"


def test_invalid_pattern_token_is_rejected() -> None:
    client = TestClient(app)

    response = client.put(
        "/jurisdictions/1ecde7a2-7f95-42e3-9cdb-0f590ffea28a/format-rules",
        json={"minLength": 6, "maxLength": 6, "patterns": ["LL*DDD"]},
    )

    assert response.status_code == 400
    assert "unsupported tokens" in response.json()["detail"]


def test_pattern_length_conflict_is_rejected() -> None:
    client = TestClient(app)

    response = client.put(
        "/jurisdictions/1ecde7a2-7f95-42e3-9cdb-0f590ffea28a/format-rules",
        json={"minLength": 7, "maxLength": 7, "patterns": ["LLDDDD"]},
    )

    assert response.status_code == 400
    assert "conflicts with configured length range" in response.json()["detail"]


def test_conflict_with_constraints_is_rejected() -> None:
    client = TestClient(app)
    constraint_response = client.put(
        "/jurisdictions/1ecde7a2-7f95-42e3-9cdb-0f590ffea28a/constraints",
        json={
            "allowedCharacters": ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
            "forbiddenSubstitutionGroups": [],
        },
    )
    assert constraint_response.status_code == 200

    response = client.put(
        "/jurisdictions/1ecde7a2-7f95-42e3-9cdb-0f590ffea28a/format-rules",
        json={"minLength": 6, "maxLength": 6, "patterns": ["LLDDDD"]},
    )

    assert response.status_code == 400
    assert "no letters are allowed" in response.json()["detail"]
