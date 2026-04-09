from fastapi.testclient import TestClient

from api.dependencies.services import get_auth_service
from app import app

ADMIN_ID = "f5a7c162-b2eb-4874-b982-5f8f6f53cf6a"
OPERATOR_ID = "f82423f2-e5c2-4318-a7d3-d7f6561ea9c0"


def setup_function() -> None:
    get_auth_service().reset_state()


def test_list_users_contract_shape() -> None:
    client = TestClient(app)

    response = client.get("/users")

    assert response.status_code == 200
    payload = response.json()
    assert set(payload.keys()) == {"users"}
    assert len(payload["users"]) >= 2
    assert set(payload["users"][0].keys()) == {"id", "email", "displayName", "role", "status"}


def test_change_user_role_contract_shape() -> None:
    client = TestClient(app)

    response = client.patch(
        f"/users/{OPERATOR_ID}/role",
        headers={"X-Acting-User-Id": ADMIN_ID},
        json={"role": "ADMIN"},
    )

    assert response.status_code == 200
    payload = response.json()
    assert set(payload.keys()) == {"user", "effectiveOnNextLogin", "message"}
    assert payload["effectiveOnNextLogin"] is True
    assert payload["user"]["role"] == "ADMIN"


def test_create_user_contract_shape() -> None:
    client = TestClient(app)

    response = client.post(
        "/users",
        headers={"X-Acting-User-Id": ADMIN_ID},
        json={
            "email": "create.contract@alpr.local",
            "displayName": "Create Contract",
            "role": "OPERATOR",
            "password": "CreatePass123!",
        },
    )

    assert response.status_code == 201
    payload = response.json()
    assert set(payload.keys()) == {"user", "message"}
    assert set(payload["user"].keys()) == {"id", "email", "displayName", "role", "status"}
    assert payload["user"]["email"] == "create.contract@alpr.local"
