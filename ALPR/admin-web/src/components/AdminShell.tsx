import { Link, Outlet, useNavigate } from "react-router-dom";
import { clearAuthSession } from "../lib/auth";

export function AdminShell() {
  const navigate = useNavigate();

  function handleLogout() {
    clearAuthSession();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand brand-link" to="/admin">
          ALPR Admin Portal
        </Link>
        <div className="topbar-actions">
          <nav aria-label="Primary">
            <Link className="nav-link" to="/admin">
              Dashboard
            </Link>
            <Link className="nav-link" to="/registry/uploads">
              Registry Uploads
            </Link>
            <Link className="nav-link" to="/registry/records">
              Registry Records
            </Link>
            <Link className="nav-link" to="/jurisdictions/constraints">
              Constraints
            </Link>
            <Link className="nav-link" to="/jurisdictions/format-rules">
              Format Rules
            </Link>
            <Link className="nav-link" to="/users">
              User Management
            </Link>
            <Link className="nav-link" to="/enforcement/records">
              Enforcement Records
            </Link>
            <Link className="nav-link" to="/audit/logs">
              Audit Logs
            </Link>
            <Link className="nav-link" to="/registry/versions">
              Version History
            </Link>
          </nav>
          <button className="secondary-btn topbar-logout" type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      <div className="content-wrap">
        <Outlet />
      </div>
    </div>
  );
}
