from __future__ import annotations

from api.schemas.users import (
    ManageableUserSummary,
    UserCreateResult,
    UserListResponse,
    UserRoleChangeResult,
)
from models.user_account import UserRole
from repositories.user_repository import InMemoryUserRepository
from services.audit_service import InMemoryAuditService


class UserRoleService:
    def __init__(self, repository: InMemoryUserRepository, audit_service: InMemoryAuditService) -> None:
        self._repository = repository
        self._audit_service = audit_service

    def reset_state(self) -> None:
        self._repository.reset_state()

    def list_users(self) -> UserListResponse:
        users = [self._to_summary(user) for user in self._repository.list_users()]
        return UserListResponse(users=users)

    def change_user_role(
        self,
        *,
        target_user_id: str,
        target_role: UserRole,
        acting_user_id: str,
    ) -> UserRoleChangeResult | None:
        acting_user = self._repository.get_user_by_id(acting_user_id)
        if acting_user is None or acting_user.role != UserRole.ADMIN:
            raise ValueError("Only admin users can change roles")

        target_user = self._repository.get_user_by_id(target_user_id)
        if target_user is None:
            return None

        if target_user.id == acting_user.id:
            raise ValueError("Admins cannot change their own role")

        if target_user.role == target_role:
            raise ValueError("Selected role matches the user's current role")

        if (
            target_user.role == UserRole.ADMIN
            and target_role == UserRole.OPERATOR
            and self._repository.count_active_admins() <= 1
        ):
            raise ValueError("At least one admin user must remain in the system")

        updated_user = self._repository.save_role(target_user.id, target_role)
        if updated_user is None:
            return None

        self._audit_service.record(
            action_type="USER_ROLE_CHANGED",
            summary="User role changed",
            metadata={
                "actorUserId": acting_user.id,
                "targetUserId": target_user.id,
                "previousRole": target_user.role.value,
                "newRole": target_role.value,
            },
        )
        return UserRoleChangeResult(
            user=self._to_summary(updated_user),
            effectiveOnNextLogin=True,
            message="Role change saved. The new role applies on the user's next login.",
        )

    def create_user(
        self,
        *,
        email: str,
        display_name: str,
        role: UserRole,
        password: str,
        acting_user_id: str,
    ) -> UserCreateResult:
        acting_user = self._repository.get_user_by_id(acting_user_id)
        if acting_user is None or acting_user.role != UserRole.ADMIN:
            raise ValueError("Only admin users can create users")

        normalized_email = email.strip().lower()
        normalized_name = display_name.strip()
        if not normalized_email or "@" not in normalized_email:
            raise ValueError("A valid email is required")
        if not normalized_name:
            raise ValueError("Display name is required")
        if len(password) < 8:
            raise ValueError("Password must be at least 8 characters")

        created_user = self._repository.create_user(
            email=normalized_email,
            display_name=normalized_name,
            role=role,
            password=password,
        )
        if created_user is None:
            raise ValueError("User with this email already exists")

        self._audit_service.record(
            action_type="USER_CREATED",
            summary="User account created",
            metadata={
                "actorUserId": acting_user.id,
                "targetUserId": created_user.id,
                "email": created_user.email,
                "role": created_user.role.value,
            },
        )
        return UserCreateResult(
            user=self._to_summary(created_user),
            message="User created successfully.",
        )

    def _to_summary(self, user) -> ManageableUserSummary:
        return ManageableUserSummary(
            id=user.id,
            email=user.email,
            displayName=user.display_name,
            role=user.role.value,
            status=user.status.value,
        )
