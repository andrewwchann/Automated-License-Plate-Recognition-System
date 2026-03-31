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
            <div className="nav-group">
              <span className="nav-group-trigger" aria-hidden="true">
                Registry
              </span>
              <div className="nav-group-list" role="menu" aria-label="Registry navigation">
                <Link className="nav-link" to="/registry/uploads">
                  Uploads
                </Link>
                <Link className="nav-link" to="/registry/records">
                  Records
                </Link>
                <Link className="nav-link" to="/registry/versions">
                  Version History
                </Link>
              </div>
            </div>
            <div className="nav-group">
              <span className="nav-group-trigger" aria-hidden="true">
                Rules
              </span>
              <div className="nav-group-list" role="menu" aria-label="Rules navigation">
                <Link className="nav-link" to="/jurisdictions/constraints">
                  Constraints
                </Link>
                <Link className="nav-link" to="/jurisdictions/format-rules">
                  Format Rules
                </Link>
              </div>
            </div>
            <div className="nav-group">
              <span className="nav-group-trigger" aria-hidden="true">
                Operations
              </span>
              <div className="nav-group-list" role="menu" aria-label="Operations navigation">
                <Link className="nav-link" to="/enforcement/records">
                  Violation Evidence
                </Link>
                <Link className="nav-link" to="/audit/logs">
                  Audit Logs
                </Link>
                <Link className="nav-link" to="/exports">
                  Exports
                </Link>
                <Link className="nav-link" to="/users">
                  User Management
                </Link>
              </div>
            </div>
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
