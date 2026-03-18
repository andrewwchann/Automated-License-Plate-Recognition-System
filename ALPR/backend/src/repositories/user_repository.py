from __future__ import annotations

from dataclasses import replace

from models.user_account import UserAccount, UserRole, UserStatus


class InMemoryUserRepository:
    def __init__(self) -> None:
        self._users_by_id: dict[str, UserAccount] = {}
        self._users_by_email: dict[str, str] = {}
        self._passwords_by_user_id: dict[str, str] = {}
        self._seed_users()

    def reset_state(self) -> None:
        self._users_by_id.clear()
        self._users_by_email.clear()
        self._passwords_by_user_id.clear()
        self._seed_users()

    def list_users(self) -> list[UserAccount]:
        return sorted(self._users_by_id.values(), key=lambda user: user.email)

    def get_user_by_id(self, user_id: str) -> UserAccount | None:
        return self._users_by_id.get(user_id)

    def get_user_by_email(self, email: str) -> UserAccount | None:
        user_id = self._users_by_email.get(email.strip().lower())
        if user_id is None:
            return None
        return self._users_by_id.get(user_id)

    def verify_credentials(self, email: str, password: str) -> UserAccount | None:
        user = self.get_user_by_email(email)
        if user is None:
            return None
        expected_password = self._passwords_by_user_id.get(user.id)
        if expected_password != password:
            return None
        return user

    def count_active_admins(self) -> int:
        return len(
            [
                user
                for user in self._users_by_id.values()
                if user.role == UserRole.ADMIN and user.status == UserStatus.ACTIVE
            ]
        )

    def save_role(self, user_id: str, role: UserRole) -> UserAccount | None:
        user = self._users_by_id.get(user_id)
        if user is None:
            return None
        updated = replace(user, role=role)
        self._users_by_id[user_id] = updated
        return updated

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
        self._users_by_id = {
            admin.id: admin,
            operator.id: operator,
        }
        self._users_by_email = {
            admin.email: admin.id,
            operator.email: operator.id,
        }
        self._passwords_by_user_id = {
            admin.id: "Admin123!",
            operator.id: "Operator123!",
        }
