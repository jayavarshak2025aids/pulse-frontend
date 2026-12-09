import { ArrowDownRight, ArrowUpRight, MoreHorizontal } from "lucide-react";

function initials(name = "") {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
}

export default function TaskTable({ tasks, onEdit, onStatusChange, onDelete, user, compact = false }) {
  return (
    <div className="table-scroll">
      <table className="task-table">
        <thead><tr><th>Task name</th><th>Priority</th><th>Status</th><th>Due date</th><th>Assignee</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {tasks.map((task) => {
            const assignee = task.assignedTo;
            const due = task.dueDate ? new Date(task.dueDate) : null;
            const overdue = due && due < new Date() && task.status !== "Completed";
            return <tr key={task._id}>
              <td><button className="task-title-button" onClick={() => onEdit(task)}><strong>{task.title}</strong>{!compact && <small>{task.description || "No description added"}</small>}</button></td>
              <td><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority === "High" ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{task.priority}</span></td>
              <td><select aria-label={`Status for ${task.title}`} className={`status-select status-${task.status.toLowerCase().replace(" ", "-")}`} value={task.status} onChange={(event) => onStatusChange(task, event.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select></td>
              <td><span className={overdue ? "due-overdue" : "due-date"}>{due ? due.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" }) : "—"}</span></td>
              <td><div className="assignee-cell">{assignee ? <><span className="avatar avatar-small">{initials(assignee.name)}</span><span>{assignee.name}</span></> : <span className="unassigned">Unassigned</span>}</div></td>
              <td><div className="row-actions"><button aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}><MoreHorizontal size={17} /></button>{user?.role === "admin" && <button className="delete-action" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)}><span>Delete</span></button>}</div></td>
            </tr>;
          })}
          {tasks.length === 0 && <tr><td colSpan="6"><div className="empty-row"><div className="empty-symbol">✓</div><strong>Nothing on your plate</strong><span>Your tasks will show up here once they’re created.</span></div></td></tr>}
        </tbody>
      </table>
    </div>
  );
}
