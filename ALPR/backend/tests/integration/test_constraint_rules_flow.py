from fastapi.testclient import TestClient

from api.dependencies.services import get_constraint_rule_service
from app import app


def setup_function() -> None:
    get_constraint_rule_service().reset_state()


def test_pending_sync_on_valid_save() -> None:
    client = TestClient(app)

    response = client.put(
        "/jurisdictions/1ecde7a2-7f95-42e3-9cdb-0f590ffea28a/constraints",
        json={
            "allowedCharacters": ["A", "B", "8", "0"],
            "forbiddenSubstitutionGroups": [["B", "8"]],
        },
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["syncStatus"] == "PENDING_SYNC"
    assert payload["forbiddenSubstitutionGroups"] == [["8", "B"]]


def test_rejects_unsupported_characters() -> None:
    client = TestClient(app)

    response = client.put(
        "/jurisdictions/1ecde7a2-7f95-42e3-9cdb-0f590ffea28a/constraints",
        json={
            "allowedCharacters": ["A", "#"],
            "forbiddenSubstitutionGroups": [],
        },
    )

    assert response.status_code == 400
    assert "Unsupported allowed character" in response.json()["detail"]


def test_rejects_conflicting_substitution_groups() -> None:
    client = TestClient(app)

    response = client.put(
        "/jurisdictions/1ecde7a2-7f95-42e3-9cdb-0f590ffea28a/constraints",
        json={
            "allowedCharacters": ["A", "B", "8", "0"],
            "forbiddenSubstitutionGroups": [["B", "8"], ["8", "0"]],
        },
    )

    assert response.status_code == 400
    assert "cannot appear in multiple substitution groups" in response.json()["detail"]
