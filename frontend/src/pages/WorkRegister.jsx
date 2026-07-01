import { useState } from 'react';
import { useApp, STAGES, isUrgentType } from '../context/AppContext';
import { daysUntil } from '../utils';
import TaskTable from '../components/TaskTable';
import Modal from '../components/Modal';
import TaskForm from '../components/TaskForm';

export default function WorkRegister({ navigate, initialFilters = {} }) {
  const { currentUser, tasks, staff, adminProfile } = useApp();
  const isAdmin = currentUser.role === 'admin';

  const [tFilter, setTFilter] = useState(initialFilters.tFilter || 'active');
  const [uFilter, setUFilter] = useState(initialFilters.uFilter || 'all');
  const [showNewTask, setShowNewTask] = useState(false);

  let list = isAdmin ? tasks : tasks.filter(t => t.assigned_to === currentUser.id);
  if (tFilter === 'active') list = list.filter(t => t.status !== 'completed');
  else if (tFilter === 'overdue') list = list.filter(t => t.status !== 'completed' && daysUntil(t.due_date) < 0);
  else if (tFilter === 'urgent') list = list.filter(t => isUrgentType(t.type) && t.status !== 'completed');
  else if (tFilter !== 'all') list = list.filter(t => t.status === tFilter);
  if (isAdmin && uFilter !== 'all') list = list.filter(t => t.assigned_to === uFilter);
  list = [...list].sort((a, b) => new Date(a.due_date || '2999-01-01') - new Date(b.due_date || '2999-01-01'));

  const urgentList = (isAdmin ? tasks : tasks.filter(t => t.assigned_to === currentUser.id))
    .filter(t => isUrgentType(t.type) && t.status !== 'completed')
    .sort((a, b) => new Date(a.due_date || '2999-01-01') - new Date(b.due_date || '2999-01-01'));

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Work Register</div>
          <div className="page-sub">Track active deliverables (Completed items are moved to Completed Work tab)</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-small" onClick={() => navigate('dashboard')}>🏠 Dashboard</button>
          {isAdmin && <button className="btn" onClick={() => setShowNewTask(true)}>+ Allocate Work</button>}
        </div>
      </div>

      <div className="toolbar">
        <select value={tFilter} onChange={e => setTFilter(e.target.value)} style={{ width: 220 }}>
          <option value="active">Active (Incomplete)</option>
          <option value="all">All Stages (Inc. Completed)</option>
          <option value="overdue">Overdue</option>
          <option value="urgent">⚠ Urgent Only</option>
          {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        {isAdmin && (
          <select value={uFilter} onChange={e => setUFilter(e.target.value)} style={{ width: 220 }}>
            <option value="all">All Staff Members</option>
            <option value="admin">{adminProfile.name} (Owner)</option>
            {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        )}
      </div>

      {urgentList.length > 0 && tFilter !== 'urgent' && (
        <div className="urgent-box">
          <div className="urgent-head">⚠ {urgentList.length} Urgent Matter{urgentList.length > 1 ? 's' : ''} Pending</div>
          <TaskTable list={urgentList} />
        </div>
      )}

      <TaskTable list={list} />

      {showNewTask && (
        <Modal onClose={() => setShowNewTask(false)}>
          <TaskForm taskId={null} onClose={() => setShowNewTask(false)} />
        </Modal>
      )}
    </div>
  );
}
