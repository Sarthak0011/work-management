import { useState } from 'react';
import { useApp, STAGES, isUrgentType } from '../context/AppContext';
import { fmtDate, waLink, taskMsg } from '../utils';
import Modal from '../components/Modal';
import TaskForm from '../components/TaskForm';

export default function ClientWiseView({ navigate }) {
  const { currentUser, tasks, clients, adminProfile, showToast, markTaskRead } = useApp();
  const isAdmin = currentUser.role === 'admin';
  const [openTaskId, setOpenTaskId] = useState(null);

  const myTasks = isAdmin ? tasks : tasks.filter(t => t.assigned_to === currentUser.id);
  const active = myTasks.filter(t => t.status !== 'completed');
  const clientsWithTasks = clients.filter(c => active.some(t => t.client_id === c.id))
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  const unassigned = active.filter(t => !t.client_id);

  const openTask = async (task) => {
    if (task.unread && task.unread[currentUser.id]) await markTaskRead(task.id);
    setOpenTaskId(task.id);
  };

  const handleSendWA = (task) => {
    const client = clients.find(c => c.id === task.client_id);
    if (!client || !client.phone) { showToast('No phone number saved for this client.', 'warn'); return; }
    const msg = taskMsg(task, client, adminProfile.name, STAGES);
    window.open(waLink(client.phone, msg), '_blank');
  };

  const handleSendMail = (task) => {
    const client = clients.find(c => c.id === task.client_id);
    if (!client || !client.email) { showToast('No email address saved for this client.', 'warn'); return; }
    const subject = `Update: ${task.title} - ${task.type}`;
    const body = taskMsg(task, client, adminProfile.name, STAGES);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(client.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank');
  };

  if (!clientsWithTasks.length && !unassigned.length) {
    return (
      <div>
        <div className="page-head">
          <div>
            <div className="page-title">Client-wise View</div>
            <div className="page-sub">Active work grouped by client</div>
          </div>
          <div className="page-actions">
            <button className="btn btn-ghost btn-small" onClick={() => navigate('dashboard')}>🏠 Dashboard</button>
          </div>
        </div>
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>No active tasks found.</div>
      </div>
    );
  }

  const getUserName = (id) => {
    if (!id) return '—';
    return id; // Will be resolved in row
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Client-wise View</div>
          <div className="page-sub">Active work grouped by client — continuous single line format</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-small" onClick={() => navigate('dashboard')}>🏠 Dashboard</button>
        </div>
      </div>

      <div className="panel" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type of Work</th>
              <th>Assigned To</th>
              <th>Due Date</th>
              <th>Stage</th>
              <th>Edit (Open)</th>
              <th>WhatsApp</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {clientsWithTasks.map(client => {
              const clientTasks = active.filter(t => t.client_id === client.id)
                .sort((a, b) => new Date(a.due_date || '2999-01-01') - new Date(b.due_date || '2999-01-01'));
              return clientTasks.map((t, index) => {
                const stage = STAGES.find(s => s.id === t.status) || STAGES[0];
                const urgent = isUrgentType(t.type);
                const isUnread = t.unread && t.unread[currentUser.id];
                const waBtn = client.phone
                  ? <button className="btn btn-wa btn-small" onClick={() => handleSendWA(t)}>💬</button>
                  : <span style={{ fontSize: 11, color: 'var(--border-strong)' }}>—</span>;
                const mailBtn = client.email
                  ? <button className="btn btn-mail btn-small" onClick={() => handleSendMail(t)}>✉</button>
                  : <span style={{ fontSize: 11, color: 'var(--border-strong)' }}>—</span>;

                return (
                  <tr key={t.id} className={urgent ? 'urgent-row' : ''}>
                    <td>{index === 0 ? <strong>{client.name}</strong> : ''}</td>
                    <td>
                      <strong>{t.title}</strong>
                      <br />
                      <span style={{ fontSize: 11, color: urgent ? 'var(--danger)' : 'var(--text-muted)', fontWeight: 700 }}>
                        {t.type}{urgent && <span className="badge badge-urgent" style={{ fontSize: 10, marginLeft: 4 }}>⚠</span>}
                      </span>
                    </td>
                    <td><AssignedName task={t} /></td>
                    <td style={{ fontSize: 12 }}>{fmtDate(t.due_date)}</td>
                    <td><span className={`badge badge-${t.status}`}>{stage.label}</span></td>
                    <td>
                      <button className={`btn btn-ghost btn-small${isUnread ? ' blink-btn' : ''}`} onClick={() => openTask(t)}>Open</button>
                    </td>
                    <td>{waBtn}</td>
                    <td>{mailBtn}</td>
                  </tr>
                );
              });
            })}
            {unassigned.map((t, index) => {
              const stage = STAGES.find(s => s.id === t.status) || STAGES[0];
              const isUnread = t.unread && t.unread[currentUser.id];
              return (
                <tr key={t.id}>
                  <td><span style={{ color: 'var(--text-muted)' }}>Unassigned Client</span></td>
                  <td>
                    <strong>{t.title}</strong><br />
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{t.type}</span>
                  </td>
                  <td><AssignedName task={t} /></td>
                  <td style={{ fontSize: 12 }}>{fmtDate(t.due_date)}</td>
                  <td><span className={`badge badge-${t.status}`}>{stage.label}</span></td>
                  <td>
                    <button className={`btn btn-ghost btn-small${isUnread ? ' blink-btn' : ''}`} onClick={() => openTask(t)}>Open</button>
                  </td>
                  <td>—</td>
                  <td>—</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {openTaskId && (
        <Modal onClose={() => setOpenTaskId(null)}>
          <TaskForm taskId={openTaskId} onClose={() => setOpenTaskId(null)} />
        </Modal>
      )}
    </div>
  );
}

function AssignedName({ task }) {
  const { getUserName } = useApp();
  return <>{getUserName(task.assigned_to)}</>;
}
