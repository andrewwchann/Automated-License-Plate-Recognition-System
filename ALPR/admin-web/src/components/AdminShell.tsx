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
        </nav>
      </header>
      <div className="content-wrap">
        <Outlet />
      </div>
    </div>
  );
}
