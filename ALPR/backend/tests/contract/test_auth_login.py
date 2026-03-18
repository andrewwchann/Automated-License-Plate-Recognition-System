from fastapi.testclient import TestClient

from app import app


def test_login_success_contract_shape() -> None:
    client = TestClient(app)

    response = client.post(
        "/auth/login",
        json={"identifier": "admin@alpr.local", "password": "Admin123!"},
    )

    assert response.status_code == 200
    payload = response.json()
    assert set(payload.keys()) == {"user", "role", "sessionStatus", "redirectTo"}
    assert payload["role"] == "ADMIN"
    assert payload["sessionStatus"] == "ACTIVE"
    assert payload["redirectTo"] == "/admin"
    assert set(payload["user"].keys()) == {"id", "email", "displayName", "status", "mfaEnabled"}


def test_login_invalid_credentials_returns_401() -> None:
    client = TestClient(app)

    response = client.post(
        "/auth/login",
        json={"identifier": "admin@alpr.local", "password": "wrong-password"},
    )

    assert response.status_code == 401


def test_login_non_admin_returns_403_with_denied_session() -> None:
    client = TestClient(app)

    response = client.post(
        "/auth/login",
        json={"identifier": "operator@alpr.local", "password": "Operator123!"},
    )

    assert response.status_code == 403
    payload = response.json()
    assert payload["role"] == "OPERATOR"
    assert payload["sessionStatus"] == "DENIED_NON_ADMIN"
    assert payload["redirectTo"] == "/not-authorized"
