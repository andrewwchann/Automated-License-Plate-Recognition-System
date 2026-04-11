from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from uuid import uuid4

from api.schemas.auth import LoginResponse, Role, SessionStatus, UserSummary
from models.auth_session import AuthSession, SessionClientType
from models.user_account import UserRole, UserStatus
from repositories.user_repository import InMemoryUserRepository
from services.audit_service import InMemoryAuditService


@dataclass(slots=True)
class LoginOutcome:
    status_code: int
    payload: LoginResponse | None
    session_token: str | None
    message: str | None = None


class InMemoryAuthService:
    def __init__(self, audit_service: InMemoryAuditService, user_repository: InMemoryUserRepository) -> None:
        self._audit_service = audit_service
        self._user_repository = user_repository
        self._sessions: dict[str, AuthSession] = {}
        self._failed_attempts: dict[str, list[datetime]] = {}

    def reset_state(self) -> None:
        self._sessions.clear()
        self._failed_attempts.clear()
        self._user_repository.reset_state()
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
        user = self._user_repository.verify_credentials(normalized_identifier, password)
        if user is None:
            self._track_failed_login(source=source, identifier=normalized_identifier)
            return LoginOutcome(
                status_code=401,
                payload=None,
                session_token=None,
                message="Invalid credentials",
            )
        if user.status != UserStatus.ACTIVE:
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

    def purge_older_than_days(self, *, days: int, now: datetime | None = None) -> int:
        current_time = now or datetime.now(UTC)
        cutoff = current_time - timedelta(days=days)
        purged = 0

        expired_session_ids = [
            session_id
            for session_id, session in self._sessions.items()
            if session.expires_at <= current_time or session.issued_at < cutoff
        ]
        for session_id in expired_session_ids:
            self._sessions.pop(session_id, None)
        purged += len(expired_session_ids)

        for source, attempts in list(self._failed_attempts.items()):
            remaining = [attempt for attempt in attempts if attempt >= cutoff]
            if remaining:
                self._failed_attempts[source] = remaining
            else:
                self._failed_attempts.pop(source, None)
            purged += len(attempts) - len(remaining)

        return purged
