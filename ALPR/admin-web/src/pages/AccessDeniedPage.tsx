export function AccessDeniedPage() {
  return (
    <main className="page-wrap">
      <section className="card auth-card">
        <h1>Access denied</h1>
        <p>Your account is authenticated but does not have admin access.</p>
      </section>
    </main>
  );
}
