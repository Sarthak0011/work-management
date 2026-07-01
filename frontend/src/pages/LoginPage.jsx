import { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const { connectDB, login, showToast } = useApp();

  // Step 1: DB connection
  const [step, setStep] = useState('connect'); // 'connect' | 'login'
  const [dbUser, setDbUser] = useState('');
  const [dbPass, setDbPass] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState('');

  // Step 2: App login
  const [appUsers, setAppUsers] = useState({ admin: { name: 'Admin' }, staff: [] });
  const [selectedUser, setSelectedUser] = useState('admin');
  const [appPassword, setAppPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  const handleConnect = async (e) => {
    e?.preventDefault();
    if (!dbUser.trim()) { setConnectError('Please enter your PostgreSQL username.'); return; }
    setConnecting(true);
    setConnectError('');
    try {
      const data = await connectDB(dbUser.trim(), dbPass);
      setAppUsers({ admin: data.admin, staff: data.staff });
      setStep('login');
    } catch (err) {
      setConnectError(err.response?.data?.error || 'Could not connect to database. Check credentials.');
    } finally {
      setConnecting(false);
    }
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      await login(selectedUser, appPassword);
    } catch (err) {
      setLoginError('Incorrect password. Please try again.');
    } finally {
      setLoggingIn(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-box">
        <h1>JSC - CA</h1>
        <p>CA Office Workflow Manager</p>

        {step === 'connect' ? (
          <>
            <div style={{
              background: 'linear-gradient(135deg,#eff6ff,#dbeafe)',
              border: '1px solid #bfdbfe',
              borderRadius: 10,
              padding: '10px 14px',
              marginBottom: 20,
              fontSize: 12,
              color: '#1e40af',
              fontWeight: 600,
              textAlign: 'left',
            }}>
              🗄 Connect to your PostgreSQL database first
            </div>

            <form onSubmit={handleConnect}>
              <div className="field" style={{ textAlign: 'left' }}>
                <label>PostgreSQL Username</label>
                <input
                  type="text"
                  id="dbUser"
                  placeholder="e.g. postgres"
                  value={dbUser}
                  autoFocus
                  onChange={e => setDbUser(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleConnect()}
                />
              </div>
              <div className="field" style={{ textAlign: 'left', marginTop: 10 }}>
                <label>PostgreSQL Password</label>
                <input
                  type="password"
                  id="dbPass"
                  placeholder="Leave empty if no password"
                  value={dbPass}
                  onChange={e => setDbPass(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleConnect()}
                />
              </div>

              {connectError && <div className="error-msg" style={{ display: 'block' }}>{connectError}</div>}

              <button
                type="submit"
                className="btn"
                style={{ width: '100%', marginTop: 18, padding: 13, fontSize: 15 }}
                disabled={connecting}
              >
                {connecting ? 'Connecting...' : '🔌 Connect to Database'}
              </button>
            </form>
          </>
        ) : (
          <>
            <div style={{
              background: 'var(--success-light)',
              border: '1px solid var(--success)',
              borderRadius: 10,
              padding: '10px 14px',
              marginBottom: 20,
              fontSize: 12,
              color: '#065f46',
              fontWeight: 600,
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <span>✅ Connected as <b>{dbUser}</b></span>
              <button
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 11, fontWeight: 700, padding: '2px 6px' }}
                onClick={() => { setStep('connect'); setLoginError(''); setAppPassword(''); }}
              >
                Change
              </button>
            </div>

            <form onSubmit={handleLogin}>
              <div className="field" style={{ textAlign: 'left' }}>
                <label>Log in as</label>
                <select value={selectedUser} onChange={e => setSelectedUser(e.target.value)}>
                  <option value="admin">{appUsers.admin?.name || 'Admin'} (Workspace Owner)</option>
                  {appUsers.staff.map(s => (
                    <option key={s.id} value={s.id}>{s.name} (Staff)</option>
                  ))}
                </select>
              </div>
              <div className="field" style={{ textAlign: 'left', marginTop: 10 }}>
                <label>Password</label>
                <input
                  type="password"
                  id="loginPass"
                  placeholder="Enter password"
                  value={appPassword}
                  autoFocus
                  onChange={e => setAppPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                />
              </div>

              {loginError && <div className="error-msg" style={{ display: 'block' }}>{loginError}</div>}

              <button
                type="submit"
                className="btn"
                style={{ width: '100%', marginTop: 18, padding: 13, fontSize: 15 }}
                disabled={loggingIn}
              >
                {loggingIn ? 'Signing in...' : 'Secure Access'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
