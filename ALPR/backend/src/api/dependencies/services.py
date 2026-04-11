from lib.security_policy import SecurityPolicy, get_security_policy
from repositories.audit_repository import AuditRepository
from repositories.constraint_repository import InMemoryConstraintRepository
from repositories.export_repository import ExportRepository
from repositories.format_rule_repository import InMemoryFormatRuleRepository
from repositories.record_repository import RecordRepository
from repositories.registry_repository import InMemoryRegistryRepository
from repositories.user_repository import InMemoryUserRepository
from services.audit_history_service import AuditHistoryService
from services.audit_service import InMemoryAuditService
from services.auth_service import InMemoryAuthService
from services.constraint_rule_service import ConstraintRuleService
from services.data_governance_service import DataGovernanceService
from services.export_service import ExportService
from services.format_rule_service import FormatRuleService
from services.record_review_service import RecordReviewService
from services.registry_upload_service import RegistryUploadService
from services.user_role_service import UserRoleService

_security_policy = get_security_policy()
_audit_service = InMemoryAuditService()
_user_repository = InMemoryUserRepository()
_auth_service = InMemoryAuthService(audit_service=_audit_service, user_repository=_user_repository)
_registry_repository = InMemoryRegistryRepository()
_constraint_repository = InMemoryConstraintRepository()
_format_rule_repository = InMemoryFormatRuleRepository()
_registry_upload_service = RegistryUploadService(repository=_registry_repository)
_record_repository = RecordRepository(registry_repository=_registry_repository)
_export_repository = ExportRepository()
_audit_repository = AuditRepository(
    audit_service=_audit_service,
    registry_repository=_registry_repository,
    user_repository=_user_repository,
)
_record_review_service = RecordReviewService(
    repository=_record_repository,
    audit_service=_audit_service,
)
_audit_history_service = AuditHistoryService(
    repository=_audit_repository,
    audit_service=_audit_service,
)
_export_service = ExportService(
    repository=_export_repository,
    record_repository=_record_repository,
    audit_service=_audit_service,
)
_constraint_rule_service = ConstraintRuleService(
    repository=_constraint_repository,
    registry_repository=_registry_repository,
    audit_service=_audit_service,
)
_format_rule_service = FormatRuleService(
    repository=_format_rule_repository,
    constraint_repository=_constraint_repository,
    registry_repository=_registry_repository,
    audit_service=_audit_service,
)
_user_role_service = UserRoleService(repository=_user_repository, audit_service=_audit_service)
_data_governance_service = DataGovernanceService(
    audit_service=_audit_service,
    export_repository=_export_repository,
    auth_service=_auth_service,
    policy=_security_policy,
)


def get_audit_service() -> InMemoryAuditService:
    return _audit_service


def get_auth_service() -> InMemoryAuthService:
    return _auth_service


def get_registry_repository() -> InMemoryRegistryRepository:
    return _registry_repository


def get_registry_upload_service() -> RegistryUploadService:
    return _registry_upload_service


def get_record_review_service() -> RecordReviewService:
    return _record_review_service


def get_audit_history_service() -> AuditHistoryService:
    return _audit_history_service


def get_export_service() -> ExportService:
    return _export_service


def get_constraint_rule_service() -> ConstraintRuleService:
    return _constraint_rule_service


def get_format_rule_service() -> FormatRuleService:
    return _format_rule_service


def get_user_role_service() -> UserRoleService:
    return _user_role_service


def get_security_policy_service() -> SecurityPolicy:
    return _security_policy


def get_data_governance_service() -> DataGovernanceService:
    return _data_governance_service
