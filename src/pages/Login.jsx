import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Check, CircleCheckBig } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try { await login(form); navigate("/"); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  return <div className="auth-page">
    <section className="auth-story">
      <div className="auth-brand"><span className="brand-mark"><BriefcaseBusiness size={18} /></span>pulseworks<span className="brand-dot">•</span></div>
      <div className="story-content">
        <span className="story-kicker"><i /> YOUR TEAM, IN FLOW</span>
        <h1>Make good work<br />feel <em>effortless.</em></h1>
        <p>A calmer space for teams to bring big ideas to life — together.</p>
        <div className="story-proof"><div className="stacked-avatars"><span>J</span><span>M</span><span>A</span><span>+</span></div><div><strong>Built for your best work</strong><small>Tasks, people, and progress — all in sync.</small></div></div>
      </div>
      <div className="story-footer"><span>Thoughtful work. Better together.</span><span>© 2026 Pulseworks</span></div>
      <div className="story-decoration story-circle-one" /><div className="story-decoration story-circle-two" />
    </section>
    <section className="auth-panel">
      <div className="auth-topline">New to Pulseworks? <Link to="/register">Create an account <ArrowRight size={14} /></Link></div>
      <div className="auth-form-wrap">
        <div className="auth-icon"><CircleCheckBig size={23} /></div>
        <p className="eyebrow">WELCOME BACK</p><h2>Sign in to your workspace</h2><p className="auth-subtitle">Pick up right where your team left off.</p>
        <form onSubmit={submit} className="auth-form">
          <label>Email address<input type="email" placeholder="you@company.com" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Password<div className="password-wrap"><input type="password" placeholder="Enter your password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" onClick={(e) => { const input = e.currentTarget.previousSibling; input.type = input.type === "password" ? "text" : "password"; }}>{form.password ? "Show" : ""}</button></div></label>
          {error && <p className="form-error">{error}</p>}
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <ArrowRight size={16} /></button>
        </form>
        <div className="auth-note"><Check size={15} /> Your workspace is private and secure.</div>
      </div>
      <div className="auth-panel-footer"><span>Designed for teams that care about the details.</span><span>Need help? Contact your workspace admin.</span></div>
    </section>
  </div>;
}
