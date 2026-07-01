import { useState } from 'react';
import { useApp, isUrgentType } from '../context/AppContext';
import { fmtDate, daysUntil } from '../utils';
import TaskTable from '../components/TaskTable';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const YEARS = [2024, 2025, 2026, 2027];

export default function MonthlyReport({ navigate }) {
  const { tasks, staff, adminProfile } = useApp();
  const now = new Date();
  const [selMonth, setSelMonth] = useState(now.getMonth());
  const [selYear, setSelYear] = useState(now.getFullYear());

  const monthStart = new Date(selYear, selMonth, 1);
  const monthEnd = new Date(selYear, selMonth + 1, 0);

  const monthTasks = tasks.filter(t => {
    if (!t.due_date) return false;
    const d = new Date(t.due_date + 'T00:00:00');
    return d >= monthStart && d <= monthEnd;
  });

  const completed = monthTasks.filter(t => t.status === 'completed');
  const pending = monthTasks.filter(t => t.status !== 'completed');
  const overdue = pending.filter(t => daysUntil(t.due_date) < 0);
  const urgent = monthTasks.filter(t => isUrgentType(t.type) && t.status !== 'completed');
  const pct = monthTasks.length ? Math.round(completed.length / monthTasks.length * 100) : 0;

  // Category breakdown
  const catMap = {};
  monthTasks.forEach(t => { catMap[t.type] = (catMap[t.type] || 0) + 1; });

  const adminT = monthTasks.filter(t => t.assigned_to === 'admin');

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Monthly Report</div>
          <div className="page-sub">Summary for {MONTHS[selMonth]} {selYear}</div>
        </div>
        <div className="page-actions no-print">
          <button className="btn btn-ghost btn-small" onClick={() => navigate('dashboard')}>🏠 Dashboard</button>
          <button className="btn" onClick={() => window.print()}>🖨 Print / Save PDF</button>
        </div>
      </div>

      <div className="month-selector no-print">
        <label>Select Month:</label>
        <select value={selMonth} onChange={e => setSelMonth(parseInt(e.target.value))}>
          {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
        </select>
        <select value={selYear} onChange={e => setSelYear(parseInt(e.target.value))}>
          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <div className="report-grid">
        <div className="report-card"><div className="rc-val">{monthTasks.length}</div><div className="rc-lbl">Total Tasks</div></div>
        <div className="report-card"><div className="rc-val" style={{ color: 'var(--success)' }}>{completed.length}</div><div className="rc-lbl">Completed</div></div>
        <div className="report-card"><div className="rc-val" style={{ color: 'var(--info)' }}>{pending.length}</div><div className="rc-lbl">Pending</div></div>
        <div className="report-card"><div className="rc-val" style={{ color: 'var(--danger)' }}>{overdue.length}</div><div className="rc-lbl">Overdue</div></div>
        <div className="report-card"><div className="rc-val" style={{ color: 'var(--warning)' }}>{urgent.length}</div><div className="rc-lbl">Urgent Pending</div></div>
        <div className="report-card"><div className="rc-val">{pct}%</div><div className="rc-lbl">Completion Rate</div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 22 }}>
        <div className="panel">
          <div className="panel-head">Staff-wise Completion</div>
          <table style={{ boxShadow: 'none', border: 'none' }}>
            <thead><tr><th>Staff</th><th>Assigned</th><th>Done</th><th>%</th></tr></thead>
            <tbody>
              <tr>
                <td><b>{adminProfile.name} (Owner)</b></td>
                <td>{adminT.length}</td>
                <td>{adminT.filter(t => t.status === 'completed').length}</td>
                <td>{adminT.length ? Math.round(adminT.filter(t => t.status === 'completed').length / adminT.length * 100) : 0}%</td>
              </tr>
              {staff.map(s => {
                const st = monthTasks.filter(t => t.assigned_to === s.id);
                const done = st.filter(t => t.status === 'completed').length;
                return (
                  <tr key={s.id}>
                    <td><b>{s.name}</b></td>
                    <td>{st.length}</td>
                    <td>{done}</td>
                    <td>{st.length ? Math.round(done / st.length * 100) : 0}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <div className="panel-head">Category Breakdown</div>
          <table style={{ boxShadow: 'none', border: 'none' }}>
            <thead><tr><th>Category</th><th>Count</th></tr></thead>
            <tbody>
              {Object.entries(catMap).sort((a, b) => b[1] - a[1]).length === 0
                ? <tr><td colSpan={2} className="empty-note">No data</td></tr>
                : Object.entries(catMap).sort((a, b) => b[1] - a[1]).map(([type, count]) => (
                  <tr key={type}>
                    <td>
                      {type}
                      {isUrgentType(type) && <span className="badge badge-urgent" style={{ fontSize: 10, marginLeft: 4 }}>⚠</span>}
                    </td>
                    <td><b>{count}</b></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">All Tasks — {MONTHS[selMonth]} {selYear}</div>
        <TaskTable list={[...monthTasks].sort((a, b) => new Date(a.due_date) - new Date(b.due_date))} />
      </div>
    </div>
  );
}
