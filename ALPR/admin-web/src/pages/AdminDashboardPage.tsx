import { Link } from "react-router-dom";

export function AdminDashboardPage() {
  return (
    <main className="card panel">
      <h2>Admin Dashboard</h2>
      <p style={{ marginTop: "0.45rem" }}>
        Authenticated admin access is active.
      </p>
      <p style={{ marginTop: "0.8rem" }}>
        Next step:{" "}
        <Link to="/registry/uploads">Upload and review authorized plate registry updates</Link>.
      </p>
      <p style={{ marginTop: "0.6rem" }}>
        Data review: <Link to="/registry/records">Registry records</Link> and{" "}
        <Link to="/enforcement/records">enforcement records</Link>.
      </p>
    </main>
  );
}
