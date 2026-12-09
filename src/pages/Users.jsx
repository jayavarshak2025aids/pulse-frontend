import { useEffect, useState } from "react";
import { ShieldCheck, UserRound, Users as UsersIcon } from "lucide-react";
import api from "../api.js";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  async function load() {
    try { const { data } = await api.get("/users"); setUsers(data.users); setError(""); }
    catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { load(); }, []);

  async function update(user, fields) {
    try { await api.patch(`/users/${user._id}`, fields); load(); }
    catch (requestError) { setError(requestError.message); }
  }

  return <div>
    <div className="page-heading"><div><div className="date-kicker">YOUR PEOPLE, IN ONE PLACE</div><h1>Team members</h1><p>Manage workspace roles and keep your team in sync.</p></div><span className="people-count"><UsersIcon size={16} /> {users.length} people</span></div>
    {error && <div className="inline-error">{error}</div>}
    <section className="panel users-panel"><div className="panel-heading"><div><p className="eyebrow">WORKSPACE DIRECTORY</p><h2>People</h2></div><span className="directory-note"><i /> Workspace access managed by admins</span></div>
      <div className="user-list">{users.map((person) => <article className="user-row" key={person._id}><div className="user-identity"><span className={`avatar user-avatar tone-${person.name.charCodeAt(0) % 4}`}>{person.name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase()}</span><div><strong>{person.name}</strong><small>{person.email}</small></div></div><span className="task-count"><strong>{person.taskCount}</strong> assigned tasks</span><div className="user-role-control"><label className="sr-only" htmlFor={`role-${person._id}`}>Role for {person.name}</label><select id={`role-${person._id}`} value={person.role} onChange={(event) => update(person, { role: event.target.value })}><option value="member">Member</option><option value="admin">Admin</option></select>{person.role === "admin" ? <ShieldCheck size={15} /> : <UserRound size={15} />}</div><button className={`account-state ${person.active ? "is-active" : "is-paused"}`} onClick={() => update(person, { active: !person.active })}><i />{person.active ? "Active" : "Inactive"}</button></article>)}</div>
    </section>
  </div>;
}
