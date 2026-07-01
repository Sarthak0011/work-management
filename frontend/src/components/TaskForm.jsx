import { useState, useRef, useEffect } from 'react';
import { useApp, STAGES, WORK_TYPES, isUrgentType } from '../context/AppContext';
import { waLink, taskMsg } from '../utils';

export default function TaskForm({ taskId, onClose, defaultAssignTo = '' }) {
  const { tasks, clients, staff, adminProfile, currentUser, createTask, updateTask, addQuery, markTaskRead, showToast } = useApp();

  const isNew = !taskId;
  const task = taskId ? tasks.find(t => t.id === taskId) : null;
  const isAdmin = currentUser.role === 'admin';
  const isLocked = !isAdmin && !isNew;

  const [activeTab, setActiveTab] = useState('details');
  const [saving, setSaving] = useState(false);
  const [queryText, setQueryText] = useState('');
  const queryListRef = useRef(null);

  // Form state
  const [form, setForm] = useState({
    title: task?.title || '',
    clientId: task?.client_id || '',
    type: task?.type || 'GST',
    assignedTo: task?.assigned_to || defaultAssignTo || '',
    dueDate: task?.due_date ? task.due_date.split('T')[0] : '',
    status: task?.status || 'not-started',
  });

  const sortedClients = [...clients].sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  useEffect(() => {
    if (queryListRef.current) {
      queryListRef.current.scrollTop = queryListRef.current.scrollHeight;
    }
  }, [task?.queries]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isNew) {
        await createTask({
          title: form.title,
          clientId: form.clientId || null,
          type: form.type,
          assignedTo: form.assignedTo || '',
          dueDate: form.dueDate || null,
          status: form.status,
        });
      } else {
        await updateTask(taskId, {
          title: form.title,
          clientId: form.clientId || null,
          type: form.type,
          assignedTo: form.assignedTo || '',
          dueDate: form.dueDate || null,
          status: form.status,
        });
      }
      onClose();
    } catch (err) {
      showToast('❌ Error saving task', 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleAddQuery = async () => {
    if (!queryText.trim()) return;
    try {
      await addQuery(taskId, queryText.trim());
      setQueryText('');
    } catch (err) {
      showToast('❌ Error sending note', 'danger');
    }
  };

  const handleSendWA = () => {
    if (!task) return;
    const client = clients.find(c => c.id === task.client_id);
    if (!client || !client.phone) { showToast('No phone number saved for this client.', 'warn'); return; }
    const msg = taskMsg(task, client, adminProfile.name, STAGES);
    window.open(waLink(client.phone, msg), '_blank');
  };

  const handleSendMail = () => {
    if (!task) return;
    const client = clients.find(c => c.id === task.client_id);
    if (!client || !client.email) { showToast('No email address saved for this client.', 'warn'); return; }
    const subject = `Update: ${task.title} - ${task.type}`;
    const body = taskMsg(task, client, adminProfile.name, STAGES);
    openMailComposer(client.email, subject, body);
  };

  const openMailComposer = (toEmail, subject, body) => {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(toEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank');
  };

  const queries = task?.queries || [];

  return (
    <>
      <h3>{isNew ? 'Allocate New Work' : 'Manage Work Item'}</h3>

      {!isNew && (
        <div className="tab-bar">
          <button className={`tab-btn${activeTab === 'details' ? ' active' : ''}`} type="button" onClick={() => setActiveTab('details')}>
            Task Details & Status
          </button>
          <button className={`tab-btn${activeTab === 'queries' ? ' active' : ''}`} type="button" onClick={() => setActiveTab('queries')}>
            Discussion Notes ({queries.length})
          </button>
        </div>
      )}

      <form onSubmit={handleSave}>
        {/* Details Tab */}
        <div style={{ display: activeTab === 'details' ? 'block' : 'none' }}>
          <div className="field">
            <label>Task / Deliverable</label>
            <input type="text" required value={form.title} readOnly={isLocked}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Client</label>
              <select value={form.clientId} disabled={isLocked}
                onChange={e => setForm(f => ({ ...f, clientId: e.target.value }))}>
                <option value="">— Select Client —</option>
                {sortedClients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Work Category</label>
              <select value={form.type} disabled={isLocked}
                onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {WORK_TYPES.map(ty => <option key={ty}>{ty}</option>)}
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Assign To</label>
              <select value={form.assignedTo} disabled={isLocked}
                onChange={e => setForm(f => ({ ...f, assignedTo: e.target.value }))}>
                <option value="">— Unassigned —</option>
                {isAdmin && <option value="admin">{adminProfile.name} (Me - Owner)</option>}
                {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Due Date</label>
              <input type="date" value={form.dueDate} readOnly={isLocked}
                onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
            </div>
          </div>

          <div className="field" style={{ marginTop: 20, borderTop: '1px dashed var(--border)', paddingTop: 18 }}>
            <label style={{ color: 'var(--primary)', fontSize: 13 }}>Update Current Stage</label>
            <select value={form.status} style={{ fontWeight: 700, background: 'var(--bg-color)', fontSize: 15, borderColor: 'var(--primary)' }}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 5, fontWeight: 600 }}>
              Setting to "Completed" moves item to Completed Work tab automatically.
            </div>
          </div>
        </div>

        {/* Queries Tab */}
        {!isNew && (
          <div style={{ display: activeTab === 'queries' ? 'block' : 'none' }}>
            <div className="query-list" ref={queryListRef}>
              {queries.length === 0
                ? <div style={{ padding: 18, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No notes yet. Start typing below.</div>
                : queries.map((q, i) => {
                  const mine = q.sender_id === currentUser.id;
                  const senderName = q.sender_id === 'admin' ? adminProfile.name : (staff.find(s => s.id === q.sender_id)?.name || 'Unknown');
                  return (
                    <div key={i} className={`query-item${mine ? ' mine' : ''}`}>
                      <div className="query-meta">
                        {senderName} · {new Date(q.timestamp).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                      </div>
                      <div className="query-text">{q.text}</div>
                    </div>
                  );
                })
              }
            </div>
            <div className="query-input-row">
              <input type="text" placeholder="Write a note or query..." value={queryText}
                onChange={e => setQueryText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddQuery(); } }} />
              <button type="button" className="btn" onClick={handleAddQuery}>Send</button>
            </div>
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          {!isNew && (
            <>
              <button type="button" className="btn btn-wa btn-small" onClick={handleSendWA}>💬 WhatsApp</button>
              <button type="button" className="btn btn-mail btn-small" onClick={handleSendMail}>✉ Email Client</button>
            </>
          )}
          <button type="submit" className="btn" disabled={saving}>
            {saving ? 'Saving...' : 'Save & Update'}
          </button>
        </div>
      </form>
    </>
  );
}
