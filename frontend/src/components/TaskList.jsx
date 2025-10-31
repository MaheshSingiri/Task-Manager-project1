
import React, { useEffect, useState } from 'react';
import { API_BASE } from '../config';

export default function TaskList({ onUpdated }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [sortBy, setSortBy] = useState('created_at'); 

  const [editingId, setEditingId] = useState(null);
  const [editPriority, setEditPriority] = useState('');
  const [editStatus, setEditStatus] = useState('');

  async function fetchTasks() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.append('status', filterStatus);
      if (filterPriority) params.append('priority', filterPriority);
      if (sortBy === 'due_date') params.append('sort', 'due_date');
      const url = `${API_BASE}/tasks${params.toString() ? '?' + params.toString() : ''}`;
      const res = await fetch(url);
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error('Fetch tasks failed', err);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, [filterStatus, filterPriority, sortBy]);

  useEffect(() => {
    fetchTasks();
  }, [onUpdated]);

  async function applyPatch(id, body) {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Update failed');
      await fetchTasks();
      onUpdated && onUpdated();
    } catch (err) {
      console.error(err);
      alert('Update failed');
    }
  }

  async function handleToggleDone(task) {
    const next = task.status === 'Done' ? 'Open' : 'Done';
    await applyPatch(task.id, { status: next });
  }

  function startEditing(task) {
    setEditingId(task.id);
    setEditPriority(task.priority);
    setEditStatus(task.status);
  }

  async function saveEdits(id) {
    await applyPatch(id, { priority: editPriority, status: editStatus });
    setEditingId(null);
  }

  async function cancelEdits() {
    setEditingId(null);
  }

  if (loading) {
    return <div className="card"><h2>Tasks</h2><p>Loading...</p></div>;
  }

  return (
    <div className="card">
      <h2>Tasks</h2>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
        <label>
          Status:
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ marginLeft: 6 }}>
            <option value="">All</option>
            <option>Open</option>
            <option>In Progress</option>
            <option>Done</option>
          </select>
        </label>

        <label>
          Priority:
          <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} style={{ marginLeft: 6 }}>
            <option value="">All</option>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>

        <label>
          Sort by:
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ marginLeft: 6 }}>
            <option value="created_at">Newest</option>
            <option value="due_date">Due Date (earliest)</option>
          </select>
        </label>

        <button onClick={fetchTasks} style={{ marginLeft: 'auto' }}>Refresh</button>
      </div>

      {tasks.length === 0 ? (
        <p>No tasks found.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>Title</th>
              <th style={{ width: 110 }}>Priority</th>
              <th style={{ width: 130 }}>Due</th>
              <th style={{ width: 130 }}>Status</th>
              <th style={{ width: 220 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(t => (
              <tr key={t.id} style={{ borderTop: '1px solid #eee' }}>
                <td style={{ padding: '8px 4px' }}>
                  <div style={{ fontWeight: 600 }}>{t.title}</div>
                  <div style={{ fontSize: 13, color: '#555' }}>{t.description}</div>
                </td>

                <td style={{ textAlign: 'center' }}>
                  {editingId === t.id ? (
                    <select value={editPriority} onChange={e => setEditPriority(e.target.value)}>
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  ) : (
                    <span>{t.priority}</span>
                  )}
                </td>

                <td style={{ textAlign: 'center' }}>{t.due_date}</td>

                <td style={{ textAlign: 'center' }}>
                  {editingId === t.id ? (
                    <select value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                      <option>Open</option>
                      <option>In Progress</option>
                      <option>Done</option>
                    </select>
                  ) : (
                    <span>{t.status}</span>
                  )}
                </td>

                <td style={{ textAlign: 'center' }}>
                  {editingId === t.id ? (
                    <>
                      <button onClick={() => saveEdits(t.id)} style={{ marginRight: 8 }}>Save</button>
                      <button onClick={cancelEdits}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleToggleDone(t)} style={{ marginRight: 8 }}>
                        {t.status === 'Done' ? 'Reopen' : 'Mark Done'}
                      </button>
                      <button onClick={() => startEditing(t)} style={{ marginRight: 8 }}>Edit</button>
                      <button onClick={() => {
                        applyPatch(t.id, { status: 'In Progress' });
                      }}>Start</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
