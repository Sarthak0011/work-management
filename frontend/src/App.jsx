import { useState, useEffect, useCallback } from 'react';
import { AppProvider, useApp, isUrgentType } from './context/AppContext';
import { daysUntil } from './utils';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import WorkRegister from './pages/WorkRegister';
import MyWork from './pages/MyWork';
import CompletedWork from './pages/CompletedWork';
import ClientWiseView from './pages/ClientWiseView';
import MonthlyReport from './pages/MonthlyReport';
import Clients from './pages/Clients';
import Inquiries from './pages/Inquiries';
import Staff from './pages/Staff';
import ToastContainer from './components/ToastContainer';
import Modal from './components/Modal';

function AdminSettings({ onClose }) {
  const { adminProfile, updateAdmin, showToast } = useApp();
  const [form, setForm] = useState({
    name: adminProfile.name || '',
    password: adminProfile.password || '',
    email: adminProfile.email || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdmin(form);
      onClose();
    } catch {
      showToast('❌ Error saving settings', 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h3>⚙️ Admin Settings</h3>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Admin Display Name</label>
          <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </div>
        <div className="field">
          <label>Admin Password</label>
          <input type="text" required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
        </div>
        <div className="field">
          <label>Your Email Address (shown as From in email composer)</label>
          <input type="email" placeholder="e.g. office@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</button>
        </div>
      </form>
    </>
  );
}

function AppShell() {
  const { currentUser, logout, disconnectDB, tasks, showToast, loading, dbCreds } = useApp();
  const [currentView, setCurrentView] = useState('dashboard');
  const [taskFilters, setTaskFilters] = useState({});
  const [showSettings, setShowSettings] = useState(false);
  const [remindersChecked, setRemindersChecked] = useState(false);

  const navigate = useCallback((view, filters = {}) => {
    if (view !== 'tasks') setTaskFilters({});
    if (view === 'tasks' && Object.keys(filters).length > 0) setTaskFilters(filters);
    setCurrentView(view);
  }, []);

  // Due reminders once after data loads
  useEffect(() => {
    if (!currentUser || remindersChecked || tasks.length === 0) return;
    setRemindersChecked(true);
    const my = currentUser.role === 'admin' ? tasks : tasks.filter(t => t.assigned_to === currentUser.id);
    const urg = my.filter(t => isUrgentType(t.type) && t.status !== 'completed');
    const ovd = my.filter(t => t.status !== 'completed' && daysUntil(t.due_date) < 0);
    const tod = my.filter(t => t.status !== 'completed' && daysUntil(t.due_date) === 0);
    const tom = my.filter(t => t.status !== 'completed' && daysUntil(t.due_date) === 1);
    setTimeout(() => {
      if (urg.length) showToast(`⚠ <b>${urg.length} urgent matter${urg.length > 1 ? 's' : ''} pending</b> (Notice/Refund)`, 'danger', 8000);
      if (ovd.length) showToast(`🔴 <b>${ovd.length} task${ovd.length > 1 ? 's' : ''} overdue</b>`, 'danger', 7000);
      if (tod.length) showToast(`⏰ <b>${tod.length} task${tod.length > 1 ? 's' : ''} due today</b>`, 'warn', 6000);
      if (tom.length) showToast(`📅 <b>${tom.length} task${tom.length > 1 ? 's' : ''} due tomorrow</b>`, '', 5000);
    }, 1500);
  }, [currentUser, tasks, remindersChecked, showToast]);

  if (!currentUser) return <LoginPage />;

  const isAdmin = currentUser.role === 'admin';

  const navBtn = (view, label) => (
    <button
      key={view}
      className={`nav-btn${currentView === view ? ' active' : ''}`}
      onClick={() => navigate(view)}
    >
      {label}
    </button>
  );

  const renderPage = () => {
    switch (currentView) {
      case 'dashboard':   return <Dashboard navigate={navigate} />;
      case 'tasks':       return <WorkRegister navigate={navigate} initialFilters={taskFilters} />;
      case 'mywork':      return <MyWork navigate={navigate} />;
      case 'completed':   return <CompletedWork navigate={navigate} />;
      case 'clientview':  return <ClientWiseView navigate={navigate} />;
      case 'reports':     return <MonthlyReport navigate={navigate} />;
      case 'clients':     return <Clients navigate={navigate} />;
      case 'inquiries':   return <Inquiries navigate={navigate} />;
      case 'staff':       return <Staff navigate={navigate} />;
      default:            return <Dashboard navigate={navigate} />;
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">JSC - CA</div>
          <div className="brand-sub">Workflow Manager</div>
        </div>
        <div className="user-badge">
          <span>👤 {currentUser.name}</span>
          <button className="logout-btn" onClick={logout}>Exit</button>
        </div>
        <nav>
          {navBtn('dashboard',   '🏠 Dashboard')}
          {isAdmin && navBtn('mywork',  '👤 My Work (Owner)')}
          {navBtn('tasks',       '📋 Work Register')}
          {navBtn('clientview',  '🗂 Client-wise View')}
          {navBtn('completed',   '✅ Completed Work')}
          {isAdmin && navBtn('reports',   '📊 Monthly Report')}
          {isAdmin && navBtn('clients',   '👥 Clients')}
          {isAdmin && navBtn('inquiries', '📝 Inquiries')}
          {isAdmin && navBtn('staff',     '🔑 Staff & Roles')}
        </nav>
        <div className="sidebar-bottom">
          {isAdmin && (
            <button className="nav-btn btn-settings" onClick={() => setShowSettings(true)}>
              ⚙️ Admin Settings
            </button>
          )}
          {/* Show DB connection info at bottom */}
          {dbCreds && (
            <div style={{ padding: '8px 14px 12px', fontSize: 10, color: '#94a3b8', borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: 4 }}>
              🗄 DB: <b style={{ color: '#cbd5e1' }}>{dbCreds.dbUser}</b>
              <button
                style={{ display: 'block', marginTop: 4, background: 'rgba(255,255,255,0.08)', border: 'none', color: '#94a3b8', cursor: 'pointer', borderRadius: 4, padding: '2px 8px', fontSize: 10, fontFamily: 'var(--font-main)', width: '100%' }}
                onClick={disconnectDB}
              >
                Disconnect DB
              </button>
            </div>
          )}
        </div>
      </aside>

      <main className="main">
        {loading && !tasks.length
          ? <div className="loading-wrap">Loading...</div>
          : renderPage()
        }
      </main>

      {showSettings && (
        <Modal onClose={() => setShowSettings(false)}>
          <AdminSettings onClose={() => setShowSettings(false)} />
        </Modal>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
      <ToastContainer />
    </AppProvider>
  );
}
