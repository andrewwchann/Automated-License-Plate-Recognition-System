from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from uuid import uuid4

from api.schemas.auth import LoginResponse, Role, SessionStatus, UserSummary
from models.auth_session import AuthSession, SessionClientType
from models.user_account import UserAccount, UserRole, UserStatus
from services.audit_service import InMemoryAuditService


@dataclass(slots=True)
class LoginOutcome:
    status_code: int
    payload: LoginResponse | None
    session_token: str | None
    message: str | None = None


class InMemoryAuthService:
    def __init__(self, audit_service: InMemoryAuditService) -> None:
        self._audit_service = audit_service
        self._users_by_email: dict[str, tuple[UserAccount, str]] = {}
        self._sessions: dict[str, AuthSession] = {}
        self._failed_attempts: dict[str, list[datetime]] = {}
        self._seed_users()

    def _seed_users(self) -> None:
        admin = UserAccount(
            id="f5a7c162-b2eb-4874-b982-5f8f6f53cf6a",
            email="admin@alpr.local",
            display_name="Admin User",
            role=UserRole.ADMIN,
            status=UserStatus.ACTIVE,
            mfa_enabled=True,
        )
        operator = UserAccount(
            id="f82423f2-e5c2-4318-a7d3-d7f6561ea9c0",
            email="operator@alpr.local",
            display_name="Operator User",
            role=UserRole.OPERATOR,
            status=UserStatus.ACTIVE,
            mfa_enabled=False,
        )
        self._users_by_email = {
            admin.email: (admin, "Admin123!"),
            operator.email: (operator, "Operator123!"),
        }

    def reset_state(self) -> None:
        self._sessions.clear()
        self._failed_attempts.clear()
        self._audit_service.clear()

    def _track_failed_login(self, source: str, identifier: str) -> None:
        now = datetime.now(UTC)
        window_start = now - timedelta(minutes=15)
        recent_attempts = [
            attempt
            for attempt in self._failed_attempts.get(source, [])
            if attempt >= window_start
        ]
        recent_attempts.append(now)
        self._failed_attempts[source] = recent_attempts

        if len(recent_attempts) >= 5:
            self._audit_service.record(
                action_type="AUTH_SUSPICIOUS_THRESHOLD",
                summary="Repeated invalid login attempts detected",
                metadata={
                    "source": source,
                    "identifier": identifier,
                    "count": str(len(recent_attempts)),
                },
            )

    def authenticate(self, identifier: str, password: str, source: str) -> LoginOutcome:
        normalized_identifier = identifier.strip().lower()
        user_tuple = self._users_by_email.get(normalized_identifier)

        if user_tuple is None:
            self._track_failed_login(source=source, identifier=normalized_identifier)
            return LoginOutcome(
                status_code=401,
                payload=None,
                session_token=None,
                message="Invalid credentials",
            )

        user, stored_password = user_tuple
        if user.status != UserStatus.ACTIVE or stored_password != password:
            self._track_failed_login(source=source, identifier=normalized_identifier)
            return LoginOutcome(
                status_code=401,
                payload=None,
                session_token=None,
                message="Invalid credentials",
            )

        response = LoginResponse(
            user=UserSummary(
                id=user.id,
                email=user.email,
                displayName=user.display_name,
                status=user.status.value,
                mfaEnabled=user.mfa_enabled,
            ),
            role=Role(user.role.value),
            sessionStatus=SessionStatus.ACTIVE,
            redirectTo="/admin",
        )

        if user.role != UserRole.ADMIN:
            response.sessionStatus = SessionStatus.DENIED_NON_ADMIN
            response.redirectTo = "/not-authorized"
            return LoginOutcome(status_code=403, payload=response, session_token=None)

        session_id = str(uuid4())
        self._sessions[session_id] = AuthSession(
            id=session_id,
            user_id=user.id,
            issued_at=datetime.now(UTC),
            expires_at=datetime.now(UTC) + timedelta(hours=8),
            client_type=SessionClientType.ADMIN_WEB,
            client_metadata={"source": source},
        )
        return LoginOutcome(status_code=200, payload=response, session_token=session_id)

    def get_session(self, session_token: str) -> AuthSession | None:
        return self._sessions.get(session_token)
