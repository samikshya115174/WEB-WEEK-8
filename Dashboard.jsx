// Import React state/effect and the shared API/authentication helpers.
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

// Format database dates for a readable task card.
function formatDate(value) {
  if (!value) return "No due date";
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

// Render the signed-in user's task list and full CRUD controls.
export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", dueDate: "" });

  // Fetch persisted tasks from the API for the currently authenticated user.
  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get("/tasks");
      setTasks(response.data.tasks);
      setNotice(null);
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "Could not load tasks. Check your connection." });
    } finally {
      setLoading(false);
    }
  }, []);

  // Load tasks when the dashboard first appears.
  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Keep task form fields synchronized with their inputs.
  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  // Clear the form and leave edit mode.
  function resetForm() {
    setForm({ title: "", description: "", dueDate: "" });
    setEditingId(null);
  }

  // Create a new task or save changes to the selected task.
  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);
    setSaving(true);

    // Convert the date-only input to an ISO timestamp for the API.
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate ? new Date(`${form.dueDate}T12:00:00`).toISOString() : null
    };

    try {
      if (editingId) {
        // Update the server first, then synchronize the local list from its response.
        const response = await api.patch(`/tasks/${editingId}`, payload);
        setTasks((current) => current.map((task) => task._id === editingId ? response.data.task : task));
        setNotice({ type: "success", text: "Task updated successfully." });
      } else {
        // Add the new server-persisted task to local state only after success.
        const response = await api.post("/tasks", payload);
        setTasks((current) => [response.data.task, ...current]);
        setNotice({ type: "success", text: "Task created successfully." });
      }
      resetForm();
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "The task could not be saved." });
    } finally {
      setSaving(false);
    }
  }

  // Load a selected task into the form so the user can edit it.
  function beginEdit(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || "",
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Toggle completion on the server before updating the visible task.
  async function toggleComplete(task) {
    try {
      const response = await api.patch(`/tasks/${task._id}`, { isCompleted: !task.isCompleted });
      setTasks((current) => current.map((item) => item._id === task._id ? response.data.task : item));
      setNotice({ type: "success", text: response.data.message });
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "Could not update task status." });
    }
  }

  // Delete a task from the database before removing it from local state.
  async function deleteTask(taskId) {
    if (!window.confirm("Delete this task permanently?")) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((current) => current.filter((task) => task._id !== taskId));
      setNotice({ type: "success", text: "Task deleted successfully." });
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "Task could not be deleted." });
    }
  }

  // End the client session and navigate to the public login page.
  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark small">TF</span><span>TaskFlow</span></div>
        <div className="user-area">
          <span className="muted">Hello, {user?.name || "there"}</span>
          <button className="quiet" onClick={handleLogout}>Log out</button>
        </div>
      </header>

      <section className="dashboard-content">
        <div className="page-heading">
          <div><p className="eyebrow">YOUR WORKSPACE</p><h1>My tasks</h1><p className="muted">Plan your day, one task at a time.</p></div>
          <div className="task-count">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</div>
        </div>

        {notice && <div className={`notice ${notice.type}`} role="status">{notice.text}<button aria-label="Dismiss notification" onClick={() => setNotice(null)}>×</button></div>}

        <section className="panel form-panel">
          <div className="panel-heading"><h2>{editingId ? "Edit task" : "Add a task"}</h2><span className="muted">Keep it clear and actionable</span></div>
          <form className="task-form" onSubmit={handleSubmit}>
            <div className="field"><label htmlFor="title">Task title</label><input id="title" name="title" maxLength="120" required placeholder="e.g. Finish project report" value={form.title} onChange={handleChange} /></div>
            <div className="field"><label htmlFor="description">Description</label><textarea id="description" name="description" maxLength="1000" rows="3" placeholder="Add a few details…" value={form.description} onChange={handleChange} /></div>
            <div className="form-actions">
              <div className="field date-field"><label htmlFor="dueDate">Due date</label><input id="dueDate" name="dueDate" type="date" value={form.dueDate} onChange={handleChange} /></div>
              <div className="button-row">
                {editingId && <button className="secondary" type="button" onClick={resetForm}>Cancel</button>}
                <button className="primary" type="submit" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes" : "Add task"}</button>
              </div>
            </div>
          </form>
        </section>

        <section className="task-section">
          <div className="section-heading"><h2>All tasks</h2><button className="quiet" onClick={loadTasks} disabled={loading}>Refresh</button></div>
          {loading ? (
            // Show skeleton cards while the API request is in progress.
            <div className="task-grid" aria-label="Loading tasks">
              {[1, 2, 3].map((item) => <div className="skeleton" key={item}><span /><span /><span /></div>)}
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">✓</div><h3>No tasks yet</h3><p className="muted">Add your first task using the form above.</p></div>
          ) : (
            <div className="task-grid">
              {tasks.map((task) => (
                <article className={`task-card ${task.isCompleted ? "completed" : ""}`} key={task._id}>
                  <div className="task-card-top">
                    <label className="complete-control"><input type="checkbox" checked={task.isCompleted} onChange={() => toggleComplete(task)} /><span>{task.isCompleted ? "Completed" : "Mark complete"}</span></label>
                    <span className="due-date">{formatDate(task.dueDate)}</span>
                  </div>
                  <h3>{task.title}</h3>
                  <p className="task-description">{task.description || "No description provided."}</p>
                  <div className="task-actions">
                    <button className="secondary" onClick={() => beginEdit(task)}>Edit</button>
                    <button className="danger" onClick={() => deleteTask(task._id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
