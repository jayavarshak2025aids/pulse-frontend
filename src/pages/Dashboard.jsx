import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, CheckCircle2, CircleDashed, Clock3, Plus, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import TaskDialog from "../components/TaskDialog.jsx";
import TaskTable from "../components/TaskTable.jsx";
import { useSocket } from "../context/SocketContext.jsx";

const statInfo = [
  { key: "total", label: "Total tasks", icon: CircleDashed, className: "stat-blue" },
  { key: "pending", label: "To do", icon: Clock3, className: "stat-amber" },
  { key: "inProgress", label: "In progress", icon: ArrowUpRight, className: "stat-purple" },
  { key: "completed", label: "Completed", icon: CheckCircle2, className: "stat-green" }
];

export default function Dashboard() {
  const { user } = useAuth();
  const socket = useSocket();
  const [data, setData] = useState({ stats: { total: 0, pending: 0, inProgress: 0, completed: 0 }, recent: [], activity: [] });
  const [users, setUsers] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [dashboard, people] = await Promise.all([
        api.get("/tasks/dashboard"),
        user.role === "admin" ? api.get("/users") : Promise.resolve({ data: { users: [] } })
      ]);
      setData(dashboard.data);
      setUsers(people.data.users || []);
      setError("");
    } catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { load(); }, [user.role]);
  useEffect(() => {
    if (!socket) return undefined;
    socket.on("task:updated", load);
    return () => socket.off("task:updated", load);
  }, [socket, user.role]);

  async function updateStatus(task, status) {
    try { await api.patch(`/tasks/${task._id}`, { status }); load(); }
    catch (requestError) { setError(requestError.message); }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try { await api.delete(`/tasks/${task._id}`); load(); }
    catch (requestError) { setError(requestError.message); }
  }

  return <div className="dashboard-page">
    <div className="page-heading">
      <div><div className="date-kicker">{new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "2-digit", year: "numeric" }).toUpperCase()} <span>•</span> YOUR WORKSPACE</div><h1>Good morning, {user.name.split(" ")[0]} <span className="wave">✳</span></h1><p>Here’s what’s happening with your team today.</p></div>
      <button className="button button-primary" onClick={() => setDialog({ mode: "create" })}><Plus size={17} /> Create task</button>
    </div>
    {error && <div className="inline-error">{error}</div>}
    <section className="stats-grid">
      {statInfo.map(({ key, label, icon: Icon, className }, index) => <article key={key} className={`stat-card ${className}`}><div className="stat-top"><span className="stat-icon"><Icon size={18} /></span><span className="stat-trend">{index === 0 ? "ALL TIME" : "IN WORKSPACE"}</span></div><div className="stat-number">{data.stats[key]}</div><div className="stat-bottom"><span>{label}</span><span className="stat-delta"><span className="delta-dot" /> Live</span></div></article>)}
    </section>
    <section className="welcome-strip">
      <div className="welcome-icon"><Sparkles size={18} /></div><div><strong>A little progress goes a long way.</strong><p>Keep the momentum going — your next task is just one click away.</p></div><Link to="/tasks">Explore tasks <ArrowRight size={15} /></Link>
      <div className="welcome-art"><span /><span /><span /><span /><span /></div>
    </section>
    <div className="dashboard-columns">
      <section className="panel recent-panel">
        <div className="panel-heading"><div><p className="eyebrow">YOUR WORK, AT A GLANCE</p><h2>Recent tasks</h2></div><Link className="text-link" to="/tasks">View all <ArrowRight size={15} /></Link></div>
        <TaskTable tasks={data.recent} onEdit={(task) => setDialog(task)} onStatusChange={updateStatus} onDelete={deleteTask} user={user} compact />
      </section>
      <section className="panel activity-panel">
        <div className="panel-heading"><div><p className="eyebrow">WHAT’S HAPPENING</p><h2>Team activity</h2></div><span className="activity-live"><i /> LIVE</span></div>
        <div className="activity-list">{data.activity.map((item) => <div className="activity-item" key={item._id}><span className="activity-avatar">{item.user?.name?.slice(0, 1) || "P"}</span><div><p><strong>{item.user?.name || "A teammate"}</strong> {item.message.split(" ").slice(1).join(" ")}</p><small>{new Date(item.createdAt).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</small></div></div>)}{data.activity.length === 0 && <div className="activity-empty">Activity from your workspace will show up here.</div>}</div>
      </section>
    </div>
    {dialog && <TaskDialog task={dialog.mode === "create" ? null : dialog} users={users} onClose={() => setDialog(null)} onSaved={() => { setDialog(null); load(); }} />}
  </div>;
}
