// Import React state and navigation helpers for the login form.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Display the login form and request a JWT from the backend.
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Keep each input synchronized with component state.
  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  // Submit credentials and navigate only after the server authenticates the user.
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to sign in. Check the API connection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="brand-mark">TF</div>
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in to TaskFlow</h1>
        <p className="muted">Organize your work and make progress every day.</p>
        {error && <div className="notice error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required value={form.email} onChange={handleChange} />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required value={form.password} onChange={handleChange} />
          <button className="primary full" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        <p className="auth-switch">New to TaskFlow? <Link to="/signup">Create an account</Link></p>
      </section>
    </main>
  );
}
