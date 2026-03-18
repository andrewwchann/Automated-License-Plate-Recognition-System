import { Link, Outlet } from "react-router-dom";

export function AdminShell() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <h1 className="brand">ALPR Admin Portal</h1>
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
          <Link className="nav-link" to="/enforcement/records">
            Enforcement Records
          </Link>
        </nav>
      </header>
      <div className="content-wrap">
        <Outlet />
      </div>
    </div>
  );
}
