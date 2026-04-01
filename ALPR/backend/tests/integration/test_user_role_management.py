from fastapi.testclient import TestClient

from api.dependencies.services import get_auth_service
from app import app

ADMIN_ID = "f5a7c162-b2eb-4874-b982-5f8f6f53cf6a"
OPERATOR_ID = "f82423f2-e5c2-4318-a7d3-d7f6561ea9c0"


def setup_function() -> None:
    get_auth_service().reset_state()


def test_self_role_change_is_blocked() -> None:
    client = TestClient(app)

    response = client.patch(
        f"/users/{ADMIN_ID}/role",
        headers={"X-Acting-User-Id": ADMIN_ID},
        json={"role": "OPERATOR"},
    )

    assert response.status_code == 400
    assert "cannot change their own role" in response.json()["detail"]


def test_last_admin_protection_blocks_demotion() -> None:
    client = TestClient(app)

    response = client.patch(
        f"/users/{ADMIN_ID}/role",
        headers={"X-Acting-User-Id": OPERATOR_ID},
        json={"role": "OPERATOR"},
    )
    assert response.status_code == 400

    response = client.patch(
        f"/users/{ADMIN_ID}/role",
        headers={"X-Acting-User-Id": ADMIN_ID},
        json={"role": "OPERATOR"},
    )
    assert response.status_code == 400
    assert "cannot change their own role" in response.json()["detail"]


def test_role_change_applies_on_next_login_and_audits() -> None:
    client = TestClient(app)

    change_response = client.patch(
        f"/users/{OPERATOR_ID}/role",
        headers={"X-Acting-User-Id": ADMIN_ID},
        json={"role": "ADMIN"},
    )
    assert change_response.status_code == 200
    payload = change_response.json()
    assert payload["effectiveOnNextLogin"] is True

    login_response = client.post(
        "/auth/login",
        json={"identifier": "operator@alpr.local", "password": "Operator123!"},
    )
    assert login_response.status_code == 200
    assert login_response.json()["role"] == "ADMIN"

    events = get_auth_service()._audit_service.list_events()  # noqa: SLF001
    assert any(event.action_type == "USER_ROLE_CHANGED" for event in events)


def test_admin_can_create_user_and_new_user_can_login() -> None:
    client = TestClient(app)

    create_response = client.post(
        "/users",
        headers={"X-Acting-User-Id": ADMIN_ID},
        json={
            "email": "new.operator@alpr.local",
            "displayName": "New Operator",
            "role": "OPERATOR",
            "password": "NewOperator123!",
        },
    )
    assert create_response.status_code == 201
    payload = create_response.json()
    assert payload["user"]["email"] == "new.operator@alpr.local"
    assert payload["user"]["role"] == "OPERATOR"

    login_response = client.post(
        "/auth/login",
        json={"identifier": "new.operator@alpr.local", "password": "NewOperator123!"},
    )
    assert login_response.status_code == 403
    assert login_response.json()["sessionStatus"] == "DENIED_NON_ADMIN"
    assert login_response.json()["user"]["email"] == "new.operator@alpr.local"

    events = get_auth_service()._audit_service.list_events()  # noqa: SLF001
    assert any(event.action_type == "USER_CREATED" for event in events)
