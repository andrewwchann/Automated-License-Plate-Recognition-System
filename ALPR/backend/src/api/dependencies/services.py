from services.audit_service import InMemoryAuditService
from services.auth_service import InMemoryAuthService

_audit_service = InMemoryAuditService()
_auth_service = InMemoryAuthService(audit_service=_audit_service)


def get_audit_service() -> InMemoryAuditService:
    return _audit_service


def get_auth_service() -> InMemoryAuthService:
    return _auth_service
