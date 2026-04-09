from fastapi.testclient import TestClient

from api.dependencies.services import get_constraint_rule_service
from app import app


def setup_function() -> None:
    get_constraint_rule_service().reset_state()


def test_get_jurisdiction_constraints_contract() -> None:
    client = TestClient(app)

    response = client.get("/jurisdictions/1ecde7a2-7f95-42e3-9cdb-0f590ffea28a/constraints")

    assert response.status_code == 404
    assert response.json()["detail"] == "Constraint set not configured"


def test_save_jurisdiction_constraints_contract() -> None:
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
    assert payload["version"] >= 1
