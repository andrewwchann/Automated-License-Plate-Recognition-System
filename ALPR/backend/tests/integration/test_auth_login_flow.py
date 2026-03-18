from fastapi.testclient import TestClient

from api.dependencies.services import get_auth_service
from app import app


def setup_function() -> None:
    get_auth_service().reset_state()


def test_admin_login_creates_session_and_cookie() -> None:
    client = TestClient(app)

    response = client.post(
        "/auth/login",
        json={"identifier": "admin@alpr.local", "password": "Admin123!"},
    )

    assert response.status_code == 200
    assert "alpr_session" in response.cookies

    session_token = response.cookies.get("alpr_session")
    assert session_token is not None
    assert get_auth_service().get_session(session_token) is not None


def test_non_admin_login_is_denied_without_cookie() -> None:
    client = TestClient(app)

    response = client.post(
        "/auth/login",
        json={"identifier": "operator@alpr.local", "password": "Operator123!"},
    )

    assert response.status_code == 403
    assert response.cookies.get("alpr_session") is None


def test_repeated_invalid_attempts_trigger_suspicious_audit_event() -> None:
    client = TestClient(app)

    for _ in range(5):
        response = client.post(
            "/auth/login",
            json={"identifier": "admin@alpr.local", "password": "invalid"},
        )
        assert response.status_code == 401

    events = get_auth_service()._audit_service.list_events()  # noqa: SLF001
    assert any(event.action_type == "AUTH_SUSPICIOUS_THRESHOLD" for event in events)
