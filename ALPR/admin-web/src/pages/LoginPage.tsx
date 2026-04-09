import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { clearAuthSession, saveAuthSession } from "../lib/auth";
import { login } from "../services/apiClient";

const passwordResetUrl = import.meta.env.VITE_PASSWORD_RESET_URL ?? "https://auth.example.com/reset";

export function LoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const result = await login({ identifier, password });

    if (result.ok) {
      saveAuthSession(result.data);
      navigate("/admin", { replace: true });
      setSubmitting(false);
      return;
    }

    clearAuthSession();

    if (result.status === 403 && result.data?.redirectTo) {
      navigate(result.data.redirectTo, { replace: true });
      setSubmitting(false);
      return;
    }

    setError(result.message);
    setSubmitting(false);
  }

  return (
    <main className="page-wrap">
      <section className="card auth-card">
        <h1>Sign In</h1>
        <p>Use your admin credentials to access registry management workflows.</p>

        <form onSubmit={handleSubmit} className="form-grid">
          <label className="field-label" htmlFor="identifier">
            Email
          </label>
        <input
          className="field-input"
          id="identifier"
          name="identifier"
          type="email"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          required
        />

          <label className="field-label" htmlFor="password">
            Password
          </label>
        <input
          className="field-input"
          id="password"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

          <button className="primary-btn" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p style={{ marginTop: "0.9rem" }}>
          <a href={passwordResetUrl}>Forgot password?</a>
        </p>

        {error ? (
          <p className="alert" role="alert">
            {error}
          </p>
        ) : null}
      </section>
    </main>
  );
}
