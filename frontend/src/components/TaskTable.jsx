import { useApp, STAGES, isUrgentType } from '../context/AppContext';
import { fmtDate, dueCell, taskMsg, waLink } from '../utils';
import Modal from './Modal';
import TaskForm from './TaskForm';
import { useState } from 'react';

export default function TaskTable({ list, showUrgentBox = false }) {
  const { clients, staff, adminProfile, currentUser, getUserName, markTaskRead, showToast } = useApp();
  const [openTaskId, setOpenTaskId] = useState(null);

  const openTask = async (task) => {
    if (task.unread && task.unread[currentUser.id]) {
      await markTaskRead(task.id);
    }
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
    // Open email composer modal
    setOpenTaskId('mail:' + task.id);
  };

  if (!list.length) {
    return (
      <table>
        <thead><tr><th>Deliverable</th><th>Client</th><th>Assigned To</th><th>Due Date</th><th>Days Left</th><th>Stage</th><th>Actions</th></tr></thead>
        <tbody><tr><td colSpan={7} className="empty-note">No items found.</td></tr></tbody>
      </table>
    );
  }

  const urgentList = list.filter(t => isUrgentType(t.type) && t.status !== 'completed');

  return (
    <>
      {showUrgentBox && urgentList.length > 0 && (
        <div className="urgent-box">
          <div className="urgent-head">⚠ {urgentList.length} Urgent Matter{urgentList.length > 1 ? 's' : ''} Pending</div>
          <table>
            <thead><tr><th>Deliverable</th><th>Client</th><th>Assigned To</th><th>Due Date</th><th>Days Left</th><th>Stage</th><th>Actions</th></tr></thead>
            <tbody>
              {urgentList.map(t => <TaskRow key={t.id} t={t} getUserName={getUserName} clients={clients} currentUser={currentUser} onOpen={openTask} />)}
            </tbody>
          </table>
        </div>
      )}

      <table>
        <thead><tr><th>Deliverable</th><th>Client</th><th>Assigned To</th><th>Due Date</th><th>Days Left</th><th>Stage</th><th>Actions</th></tr></thead>
        <tbody>
          {list.map(t => <TaskRow key={t.id} t={t} getUserName={getUserName} clients={clients} currentUser={currentUser} onOpen={openTask} />)}
        </tbody>
      </table>

      {openTaskId && !openTaskId.startsWith('mail:') && (
        <Modal onClose={() => setOpenTaskId(null)}>
          <TaskForm taskId={openTaskId} onClose={() => setOpenTaskId(null)} />
        </Modal>
      )}
    </>
  );
}

function TaskRow({ t, getUserName, clients, currentUser, onOpen }) {
  const client = clients.find(c => c.id === t.client_id);
  const stage = STAGES.find(s => s.id === t.status) || STAGES[0];
  const urgent = isUrgentType(t.type);
  const dc = dueCell(t);
  const qCount = t.queries ? t.queries.length : (parseInt(t.query_count) || 0);
  const isUnread = t.unread && t.unread[currentUser.id];

  return (
    <tr className={urgent && t.status !== 'completed' ? 'urgent-row' : ''}>
      <td>
        <strong>{t.title}</strong>
        <div style={{ fontSize: 11, color: urgent ? 'var(--danger)' : 'var(--text-muted)', marginTop: 3, fontWeight: 700 }}>
          {t.type}
          {urgent && t.status !== 'completed' && <span className="badge badge-urgent" style={{ fontSize: 10, marginLeft: 4 }}>⚠ URGENT</span>}
        </div>
      </td>
      <td>{client ? client.name : '—'}</td>
      <td>{getUserName(t.assigned_to)}</td>
      <td style={{ fontSize: 12, fontFamily: 'var(--font-mono)' }}>{fmtDate(t.due_date)}</td>
      <td><span style={dc.style}>{dc.text}</span></td>
      <td><span className={`badge badge-${t.status}`}>{stage.label}</span></td>
      <td>
        <button
          className={`btn btn-ghost btn-small${isUnread ? ' blink-btn' : ''}`}
          onClick={() => onOpen(t)}
        >
          Open{qCount > 0 ? ` (${qCount})` : ''}
        </button>
      </td>
    </tr>
  );
}
