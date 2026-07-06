import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm px-6 py-20">
      <h1 className="mb-1 text-3xl font-medium text-ink">Log in</h1>
      <p className="mb-8 text-sm text-ink/50">Welcome back to Fieldstock.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <input required type="email" className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label">Password</label>
          <input required type="password" className="input mt-1" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-sm text-ink/60">
        Don't have an account? <Link to="/register" className="text-moss underline">Sign up</Link>
      </p>

      <div className="mt-8 rounded-sm border border-line bg-white/40 p-4 text-xs text-ink/50">
        <p className="mb-1 font-medium text-ink/70">Demo accounts (after running the seed script):</p>
        <p>Admin — admin@example.com / admin123</p>
        <p>User — user@example.com / user1234</p>
      </div>
    </div>
  );
}
