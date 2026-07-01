import { useApp } from '../context/AppContext';
import TaskTable from '../components/TaskTable';

export default function CompletedWork({ navigate }) {
  const { currentUser, tasks } = useApp();
  const isAdmin = currentUser.role === 'admin';
  const list = (isAdmin ? tasks : tasks.filter(t => t.assigned_to === currentUser.id))
    .filter(t => t.status === 'completed')
    .sort((a, b) => new Date(b.due_date || '1900-01-01') - new Date(a.due_date || '1900-01-01'));

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Completed Work</div>
          <div className="page-sub">Items automatically move here when stage is set to Completed</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-small" onClick={() => navigate('dashboard')}>🏠 Dashboard</button>
        </div>
      </div>
      <TaskTable list={list} />
    </div>
  );
}
