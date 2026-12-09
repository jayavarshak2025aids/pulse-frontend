import { useEffect, useState } from "react";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import TaskDialog from "../components/TaskDialog.jsx";
import TaskTable from "../components/TaskTable.jsx";
import { useSocket } from "../context/SocketContext.jsx";

export default function Tasks() {
  const { user } = useAuth();
  const socket = useSocket();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ search: "", status: "", sort: "updatedAt" });
  const [dialog, setDialog] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
      const [{ data }, people] = await Promise.all([
        api.get("/tasks", { params }),
        user.role === "admin" ? api.get("/users") : Promise.resolve({ data: { users: [] } })
      ]);
      setTasks(data.tasks);
      setUsers(people.data.users || []);
      setError("");
    } catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { const timer = setTimeout(load, 250); return () => clearTimeout(timer); }, [filters, user.role]);
  useEffect(() => {
    if (!socket) return undefined;
    socket.on("task:updated", load);
    return () => socket.off("task:updated", load);
  }, [socket, filters, user.role]);

  async function statusChange(task, status) {
    try { await api.patch(`/tasks/${task._id}`, { status }); load(); }
    catch (requestError) { setError(requestError.message); }
  }
  async function remove(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try { await api.delete(`/tasks/${task._id}`); load(); }
    catch (requestError) { setError(requestError.message); }
  }

  return <div>
    <div className="page-heading"><div><div className="date-kicker">YOUR SHARED WORKSPACE</div><h1>Tasks <span className="heading-count">{tasks.length}</span></h1><p>Keep the important things moving forward.</p></div><button className="button button-primary" onClick={() => setDialog({ mode: "create" })}><Plus size={17} /> Create task</button></div>
    {error && <div className="inline-error">{error}</div>}
    <section className="panel task-list-panel">
      <div className="task-toolbar"><div className="search-field"><Search size={17} /><input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Search tasks…" /></div><div className="filter-controls"><SlidersHorizontal size={16} /><select aria-label="Filter by status" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}><option value="">All statuses</option><option>Pending</option><option>In Progress</option><option>Completed</option></select><span className="toolbar-divider" /><select aria-label="Sort tasks" value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value })}><option value="updatedAt">Recently updated</option><option value="dueDate">Due date</option><option value="priority">Priority</option></select></div></div>
      <TaskTable tasks={tasks} onEdit={(task) => setDialog(task)} onStatusChange={statusChange} onDelete={remove} user={user} />
    </section>
    {dialog && <TaskDialog task={dialog.mode === "create" ? null : dialog} users={users} onClose={() => setDialog(null)} onSaved={() => { setDialog(null); load(); }} />}
  </div>;
}
