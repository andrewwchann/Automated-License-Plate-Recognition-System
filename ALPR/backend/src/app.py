from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routes.audit_history import router as audit_history_router
from api.routes.auth import router as auth_router
from api.routes.exports import router as exports_router
from api.routes.jurisdiction_constraints import router as jurisdiction_constraints_router
from api.routes.jurisdiction_format_rules import router as jurisdiction_format_rules_router
from api.routes.jurisdictions import router as jurisdictions_router
from api.routes.records import router as records_router
from api.routes.registry_uploads import router as registry_upload_router
from api.routes.users import router as users_router

app = FastAPI(title="ALPR Backend", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(jurisdictions_router)
app.include_router(jurisdiction_constraints_router)
app.include_router(jurisdiction_format_rules_router)
app.include_router(registry_upload_router)
app.include_router(records_router)
app.include_router(users_router)
app.include_router(audit_history_router)
app.include_router(exports_router)


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok"}
