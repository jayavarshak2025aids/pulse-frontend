import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try { await register(form); navigate("/"); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  return <div className="auth-page">
    <section className="auth-story">
      <div className="auth-brand"><span className="brand-mark"><BriefcaseBusiness size={18} /></span>pulseworks<span className="brand-dot">•</span></div>
      <div className="story-content"><span className="story-kicker"><i /> START SOMETHING GOOD</span><h1>Your next great<br />chapter starts <em>here.</em></h1><p>Bring your people, priorities, and progress into one shared space.</p></div>
      <div className="story-footer"><span>Thoughtful work. Better together.</span><span>© 2026 Pulseworks</span></div>
      <div className="story-decoration story-circle-one" /><div className="story-decoration story-circle-two" />
    </section>
    <section className="auth-panel">
      <div className="auth-topline">Already have an account? <Link to="/login">Sign in <ArrowRight size={14} /></Link></div>
      <div className="auth-form-wrap"><p className="eyebrow">GET YOUR TEAM STARTED</p><h2>Create your account</h2><p className="auth-subtitle">Join your workspace and get into the flow.</p>
        <form onSubmit={submit} className="auth-form">
          <label>Full name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" minLength="2" maxLength="80" placeholder="Alex Morgan" required /></label>
          <label>Work email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" placeholder="you@company.com" required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" minLength="8" placeholder="At least 8 characters" required /></label>
          {error && <p className="form-error">{error}</p>}
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Creating account…" : "Create account"} <ArrowRight size={16} /></button>
        </form><p className="legal-note">By continuing, you agree to keep your workspace respectful and secure.</p>
      </div>
      <div className="auth-panel-footer"><span>A focused space for meaningful work.</span><span>Need help? Contact your workspace admin.</span></div>
    </section>
  </div>;
}
