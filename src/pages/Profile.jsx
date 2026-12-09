import { useEffect, useState } from "react";
import { ArrowUpRight, Mail, ShieldCheck, UserRound } from "lucide-react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Profile() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get(`/users/${user.id}`).then(({ data }) => setTasks(data.tasks)).catch((requestError) => setError(requestError.message));
  }, [user.id]);

  return <div><div className="page-heading"><div><div className="date-kicker">YOUR ACCOUNT</div><h1>My profile</h1><p>Your details and assigned work, all together.</p></div></div>
    {error && <div className="inline-error">{error}</div>}
    <section className="profile-card panel"><div className="profile-cover"><div className="cover-grid" /></div><div className="profile-main"><div className="profile-avatar">{user.name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase()}</div><div className="profile-name-row"><div><h2>{user.name}</h2><p>{user.role === "admin" ? <ShieldCheck size={15} /> : <UserRound size={15} />}{user.role === "admin" ? "Workspace administrator" : "Team member"}</p></div><span className="account-state is-active"><i /> Active</span></div><div className="profile-info"><span><Mail size={16} />{user.email}</span><span><UserRound size={16} />Pulseworks Studio</span></div></div></section>
    <section className="panel assigned-panel"><div className="panel-heading"><div><p className="eyebrow">WHAT YOU’RE WORKING ON</p><h2>Assigned to me</h2></div><span className="people-count">{tasks.length} tasks</span></div><div className="profile-task-list">{tasks.map((task) => <div className="profile-task" key={task._id}><div><strong>{task.title}</strong><small>{task.status} · {task.priority} priority</small></div><span>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"} <ArrowUpRight size={14} /></span></div>)}{tasks.length === 0 && <p className="profile-empty">No tasks assigned to you yet.</p>}</div></section>
  </div>;
}
