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
    <main style={{ padding: "1.5rem", maxWidth: "30rem" }}>
      <h1>Sign In</h1>
      <p>Use your admin credentials to access registry management workflows.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="identifier">Email</label>
        <input
          id="identifier"
          name="identifier"
          type="email"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <div style={{ marginTop: "1rem" }}>
          <button type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </div>
      </form>

      <p style={{ marginTop: "1rem" }}>
        <a href={passwordResetUrl}>Forgot password?</a>
      </p>

      {error ? <p role="alert">{error}</p> : null}
    </main>
  );
}
