import { useApp, isUrgentType } from '../context/AppContext';
import { daysUntil } from '../utils';
import { useState } from 'react';

export default function Dashboard({ navigate }) {
  const { currentUser, tasks, staff, adminProfile } = useApp();
  const isAdmin = currentUser.role === 'admin';

  const my = isAdmin ? tasks : tasks.filter(t => t.assigned_to === currentUser.id);
  const pending = my.filter(t => t.status !== 'completed').length;
  const querying = my.filter(t => t.status === 'query').length;
  const overdue = my.filter(t => t.status !== 'completed' && daysUntil(t.due_date) < 0).length;
  const review = my.filter(t => t.status === 'review').length;
  const urgCount = my.filter(t => isUrgentType(t.type) && t.status !== 'completed').length;

  const ts = isAdmin ? 'all' : currentUser.id;

  const jumpToTasks = (staffId, statusId) => {
    navigate('tasks', { uFilter: staffId, tFilter: statusId });
  };

  // Admin's own work stats
  const own = tasks.filter(t => t.assigned_to === 'admin');
  const ownP = own.filter(t => t.status !== 'completed').length;
  const ownC = own.filter(t => t.status === 'completed').length;
  const ownO = own.filter(t => t.status !== 'completed' && daysUntil(t.due_date) < 0).length;

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Welcome, {currentUser.name}</div>
          <div className="page-sub">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-card c-blue" onClick={() => jumpToTasks(ts, 'active')}>
          <div className="stat-label" style={{ color: 'var(--info)' }}>Active Work</div>
          <div className="stat-value">{pending}</div>
        </div>
        <div className="stat-card c-purple" onClick={() => jumpToTasks(ts, 'review')}>
          <div className="stat-label" style={{ color: 'var(--purple)' }}>Under Review</div>
          <div className="stat-value">{review}</div>
        </div>
        <div className="stat-card c-amber" onClick={() => jumpToTasks(ts, 'query')}>
          <div className="stat-label" style={{ color: '#d97706' }}>Client Queries</div>
          <div className="stat-value">{querying}</div>
        </div>
        <div className="stat-card c-red" onClick={() => jumpToTasks(ts, 'overdue')}>
          <div className="stat-label" style={{ color: 'var(--danger)' }}>Overdue</div>
          <div className="stat-value">{overdue}</div>
        </div>
        <div
          className="stat-card"
          style={urgCount > 0
            ? { background: 'linear-gradient(135deg,#fef2f2,#fee2e2)', borderColor: 'var(--danger)', cursor: 'pointer' }
            : { background: 'linear-gradient(135deg,#f8fafc,#f1f5f9)', borderColor: 'var(--border)', cursor: 'default' }
          }
          onClick={urgCount > 0 ? () => jumpToTasks(ts, 'urgent') : undefined}
        >
          <div className="stat-label" style={{ color: urgCount > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>⚠ Urgent Matters</div>
          <div className="stat-value" style={{ color: urgCount > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>{urgCount}</div>
        </div>
      </div>

      {isAdmin && (
        <div className="mywork-strip">
          <span className="mw-title">👤 My Work (Owner)</span>
          <span className="mw-stat">Pending: <b>{ownP}</b></span>
          <span className="mw-stat">Completed: <b>{ownC}</b></span>
          {ownO > 0 && <span className="mw-stat" style={{ color: 'var(--danger)' }}>Overdue: <b style={{ color: 'var(--danger)' }}>{ownO}</b></span>}
          <button className="btn btn-small" style={{ marginLeft: 'auto', padding: '6px 14px' }} onClick={() => navigate('mywork')}>
            Open My Work →
          </button>
        </div>
      )}

      {isAdmin && staff.length > 0 && (
        <div className="panel">
          <div className="panel-head">Team Workload & Progress Tracker</div>
          <table>
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Not Started</th>
                <th>In Progress</th>
                <th>Query/Hold</th>
                <th>Under Review</th>
                <th>Completion</th>
              </tr>
            </thead>
            <tbody>
              {staff.map(s => {
                const st = tasks.filter(t => t.assigned_to === s.id);
                const cnt = (status) => st.filter(t => t.status === status).length;
                const total = st.length, done = cnt('completed');
                const pct = total === 0 ? 0 : Math.round(done / total * 100);
                const lnk = (c, sid, status) => c > 0
                  ? <a className="dash-link" onClick={() => jumpToTasks(sid, status)}>{c}</a>
                  : <span style={{ color: 'var(--border-strong)' }}>0</span>;
                return (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{lnk(cnt('not-started'), s.id, 'not-started')}</td>
                    <td>{lnk(cnt('in-progress'), s.id, 'in-progress')}</td>
                    <td>{lnk(cnt('query'), s.id, 'query')}</td>
                    <td>{lnk(cnt('review'), s.id, 'review')}</td>
                    <td style={{ width: 180 }}>
                      <div className="prog-container">
                        <div className="prog-fill" style={{ width: `${pct}%` }}></div>
                      </div>
                      <div className="prog-text">{pct}% Done ({done}/{total})</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
