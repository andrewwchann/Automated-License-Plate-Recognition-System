from repositories.record_repository import RecordRepository
from repositories.registry_repository import InMemoryRegistryRepository
from services.audit_service import InMemoryAuditService
from services.auth_service import InMemoryAuthService
from services.record_review_service import RecordReviewService
from services.registry_upload_service import RegistryUploadService

_audit_service = InMemoryAuditService()
_auth_service = InMemoryAuthService(audit_service=_audit_service)
_registry_repository = InMemoryRegistryRepository()
_registry_upload_service = RegistryUploadService(repository=_registry_repository)
_record_repository = RecordRepository(registry_repository=_registry_repository)
_record_review_service = RecordReviewService(
    repository=_record_repository,
    audit_service=_audit_service,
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
