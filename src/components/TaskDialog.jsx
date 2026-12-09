import { useEffect, useState } from "react";
import { X, Paperclip } from "lucide-react";
import api from "../api.js";

const blank = { title: "", description: "", priority: "Medium", status: "Pending", dueDate: "", assignedTo: "" };

export default function TaskDialog({ task, users, onClose, onSaved }) {
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [summarizing, setSummarizing] = useState(false);

  useEffect(() => {
    setSummary("");
    if (task) setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "",
      assignedTo: task.assignedTo?._id || task.assignedTo || ""
    });
    else setForm(blank);
  }, [task]);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, dueDate: form.dueDate ? new Date(`${form.dueDate}T00:00:00`).toISOString() : null };
      if (!payload.assignedTo) delete payload.assignedTo;
      const { data } = task
        ? await api.patch(`/tasks/${task._id}`, payload)
        : await api.post("/tasks", payload);
      let savedTask = data.task;
      if (file) {
        const upload = new FormData();
        upload.append("file", file);
        const uploaded = await api.post(`/tasks/${savedTask._id}/attachment`, upload, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        savedTask = uploaded.data.task;
      }
      onSaved(savedTask);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function generateSummary() {
    setSummarizing(true);
    setError("");
    try {
      const { data } = await api.post(`/ai/tasks/${task._id}/summary`);
      setSummary(data.summary);
    } catch (requestError) { setError(requestError.message); }
    finally { setSummarizing(false); }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="task-dialog-title">
        <div className="dialog-heading">
          <div><p className="eyebrow">{task ? "TASK DETAILS" : "NEW WORK ITEM"}</p><h2 id="task-dialog-title">{task ? "Edit task" : "Create a task"}</h2></div>
          <button className="icon-btn" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        <form onSubmit={submit} className="dialog-form">
          <label>Task title<input name="title" value={form.title} onChange={change} maxLength="120" placeholder="What needs to get done?" required autoFocus /></label>
          <label>Description<textarea name="description" value={form.description} onChange={change} maxLength="5000" rows="4" placeholder="Add context, links, or acceptance criteria…" /></label>
          <div className="form-grid">
            <label>Priority<select name="priority" value={form.priority} onChange={change}><option>Low</option><option>Medium</option><option>High</option></select></label>
            <label>Status<select name="status" value={form.status} onChange={change}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label>
          </div>
          <div className="form-grid">
            <label>Due date<input name="dueDate" type="date" value={form.dueDate} onChange={change} /></label>
            <label>Assign to<select name="assignedTo" value={form.assignedTo} onChange={change}><option value="">Unassigned</option>{users.map((person) => <option key={person._id || person.id} value={person._id || person.id}>{person.name}</option>)}</select></label>
          </div>
          <label className="file-control"><span><Paperclip size={16} />{file?.name || task?.attachment?.name || "Attach a file (PDF, JPG, PNG, WEBP · max 5 MB)"}</span><input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(event) => setFile(event.target.files?.[0] || null)} /></label>
          {task?.attachment?.url && <a className="attachment-link" href={task.attachment.url} target="_blank" rel="noopener noreferrer"><Paperclip size={14} /> Open {task.attachment.name || "attachment"}</a>}
          {task && <div className="summary-box"><div><strong><span>✦</span> AI task summary</strong><button type="button" className="summary-button" onClick={generateSummary} disabled={summarizing}>{summarizing ? "Summarizing…" : summary ? "Regenerate" : "Generate summary"}</button></div>{summary && <p>{summary}</p>}</div>}
          {error && <p className="form-error">{error}</p>}
          <div className="dialog-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? "Saving…" : task ? "Save changes" : "Create task"}</button></div>
        </form>
      </section>
    </div>
  );
}
