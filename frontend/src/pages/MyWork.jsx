import { useState } from 'react';
import { useApp, STAGES, isUrgentType } from '../context/AppContext';
import { daysUntil } from '../utils';
import TaskTable from '../components/TaskTable';
import Modal from '../components/Modal';
import TaskForm from '../components/TaskForm';

export default function MyWork({ navigate }) {
  const { currentUser, tasks } = useApp();
  const [fStatus, setFStatus] = useState('active');
  const [showNewTask, setShowNewTask] = useState(false);

  let list = tasks.filter(t => t.assigned_to === 'admin');
  if (fStatus === 'active') list = list.filter(t => t.status !== 'completed');
  else if (fStatus === 'overdue') list = list.filter(t => t.status !== 'completed' && daysUntil(t.due_date) < 0);
  else if (fStatus !== 'all') list = list.filter(t => t.status === fStatus);
  list = [...list].sort((a, b) => new Date(a.due_date || '2999-01-01') - new Date(b.due_date || '2999-01-01'));

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">My Work (Owner)</div>
          <div className="page-sub">Work allocated to yourself</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-small" onClick={() => navigate('dashboard')}>🏠 Dashboard</button>
          <button className="btn" onClick={() => setShowNewTask(true)}>+ Add to My Work</button>
        </div>
      </div>

      <div className="toolbar">
        <select value={fStatus} onChange={e => setFStatus(e.target.value)} style={{ width: 220 }}>
          <option value="active">Active (Incomplete)</option>
          <option value="all">All Stages</option>
          <option value="overdue">Overdue</option>
          {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      <TaskTable list={list} />

      {showNewTask && (
        <Modal onClose={() => setShowNewTask(false)}>
          <TaskForm taskId={null} onClose={() => setShowNewTask(false)} defaultAssignTo="admin" />
        </Modal>
      )}
    </div>
  );
}
