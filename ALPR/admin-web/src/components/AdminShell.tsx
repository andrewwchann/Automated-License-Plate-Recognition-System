import { Link, Outlet } from "react-router-dom";

export function AdminShell() {
  return (
    <div style={{ padding: "1.5rem" }}>
      <header>
        <h1>ALPR Admin Portal</h1>
        <nav aria-label="Primary">
          <Link to="/admin">Dashboard</Link>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
