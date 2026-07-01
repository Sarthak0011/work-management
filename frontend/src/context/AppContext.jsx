import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api from '../api';

const AppContext = createContext(null);

export const STAGES = [
  { id: 'not-started', label: 'Not Started' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'query', label: 'Client Query / Hold' },
  { id: 'review', label: 'Under Review' },
  { id: 'completed', label: 'Completed' },
];

export const URGENT_TYPES = ['GST Notice', 'Income Tax Notice', 'GST Refund'];
export const isUrgentType = (t) => URGENT_TYPES.includes(t);
export const WORK_TYPES = ['GST', 'Audit', 'ITR', 'TDS', 'ROC', 'Accounting', 'Advisory', 'GST Notice', 'Income Tax Notice', 'GST Refund'];

function loadSession() {
  try {
    const user = sessionStorage.getItem('jsc_user');
    const creds = sessionStorage.getItem('jsc_db_creds');
    return {
      currentUser: user ? JSON.parse(user) : null,
      dbCreds: creds ? JSON.parse(creds) : null,
    };
  } catch { return { currentUser: null, dbCreds: null }; }
}

export function AppProvider({ children }) {
  const session = loadSession();
  const [currentUser, setCurrentUser] = useState(session.currentUser);
  const [dbCreds, setDbCreds] = useState(session.dbCreds); // { dbUser, dbPass }
  const [dbConnected, setDbConnected] = useState(!!session.dbCreds);

  const [tasks, setTasks] = useState([]);
  const [clients, setClients] = useState([]);
  const [staff, setStaff] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [adminProfile, setAdminProfile] = useState({ name: 'Admin', email: '', password: 'admin123' });
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const pollRef = useRef(null);

  const showToast = useCallback((msg, type = '', duration = 4000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
  }, []);

  const fetchAll = useCallback(async () => {
    if (!currentUser || !dbCreds) return;
    try {
      const [tasksRes, clientsRes, staffRes, adminRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/clients'),
        api.get('/staff'),
        api.get('/admin'),
      ]);
      setTasks(tasksRes.data);
      setClients(clientsRes.data);
      setStaff(staffRes.data);
      setAdminProfile(adminRes.data);

      if (currentUser.role === 'admin') {
        const inqRes = await api.get('/inquiries');
        setInquiries(inqRes.data);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  }, [currentUser, dbCreds]);

  useEffect(() => {
    if (currentUser && dbCreds) {
      setLoading(true);
      fetchAll().finally(() => setLoading(false));
      pollRef.current = setInterval(fetchAll, 5000);
    }
    return () => clearInterval(pollRef.current);
  }, [currentUser, dbCreds, fetchAll]);

  // Step 1: Connect to DB with postgres credentials
  const connectDB = async (dbUser, dbPass) => {
    const res = await api.post('/connect', { dbUser, dbPass });
    const creds = { dbUser, dbPass };
    sessionStorage.setItem('jsc_db_creds', JSON.stringify(creds));
    setDbCreds(creds);
    setDbConnected(true);
    return res.data; // { admin, staff }
  };

  // Step 2: App-level login (admin or staff password)
  const login = async (userId, password) => {
    const res = await api.post('/connect/login', { userId, password });
    const user = res.data;
    sessionStorage.setItem('jsc_user', JSON.stringify(user));
    setCurrentUser(user);
    return user;
  };

  const logout = () => {
    sessionStorage.removeItem('jsc_user');
    setCurrentUser(null);
    setTasks([]); setClients([]); setStaff([]); setInquiries([]);
  };

  const disconnectDB = () => {
    sessionStorage.removeItem('jsc_db_creds');
    sessionStorage.removeItem('jsc_user');
    setDbCreds(null);
    setDbConnected(false);
    setCurrentUser(null);
    setTasks([]); setClients([]); setStaff([]); setInquiries([]);
  };

  // Tasks
  const createTask = async (data) => {
    const res = await api.post('/tasks', data);
    setTasks(prev => [...prev, res.data]);
    showToast('✅ Work allocated successfully!', 'success');
    return res.data;
  };

  const updateTask = async (id, data) => {
    const res = await api.put(`/tasks/${id}`, { ...data, isAdmin: currentUser.role === 'admin' });
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...res.data } : t));
    showToast('✅ Task updated!', 'success');
    return res.data;
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const addQuery = async (taskId, text) => {
    const task = tasks.find(t => t.id === taskId);
    const res = await api.post(`/tasks/${taskId}/queries`, {
      text,
      senderId: currentUser.id,
      senderRole: currentUser.role,
      assignedTo: task?.assigned_to,
    });
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, queries: [...(t.queries || []), res.data], query_count: (t.query_count || 0) + 1 };
      }
      return t;
    }));
    return res.data;
  };

  const markTaskRead = async (taskId) => {
    await api.put(`/tasks/${taskId}/read`, { userId: currentUser.id });
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) return { ...t, unread: { ...(t.unread || {}), [currentUser.id]: false } };
      return t;
    }));
  };

  // Clients
  const createClient = async (data) => {
    const res = await api.post('/clients', data);
    setClients(prev => [...prev, res.data].sort((a, b) => a.name.localeCompare(b.name)));
    showToast('✅ Client added!', 'success');
    return res.data;
  };

  const updateClient = async (id, data) => {
    const res = await api.put(`/clients/${id}`, data);
    setClients(prev => prev.map(c => c.id === id ? res.data : c));
    showToast('✅ Client updated!', 'success');
    return res.data;
  };

  const deleteClient = async (id) => {
    await api.delete(`/clients/${id}`);
    setClients(prev => prev.filter(c => c.id !== id));
    showToast('Client removed.', 'success');
  };

  const bulkImportClients = async (clientList) => {
    const res = await api.post('/clients/bulk', { clients: clientList });
    await fetchAll();
    return res.data.added;
  };

  // Staff
  const createStaff = async (data) => {
    const res = await api.post('/staff', data);
    setStaff(prev => [...prev, res.data]);
    showToast('✅ Staff added!', 'success');
    return res.data;
  };

  const updateStaff = async (id, data) => {
    const res = await api.put(`/staff/${id}`, data);
    setStaff(prev => prev.map(s => s.id === id ? res.data : s));
    showToast('✅ Staff updated!', 'success');
    return res.data;
  };

  // Inquiries
  const createInquiry = async (data) => {
    const res = await api.post('/inquiries', data);
    setInquiries(prev => [res.data, ...prev]);
    showToast('✅ Inquiry saved!', 'success');
    return res.data;
  };

  const updateInquiry = async (id, data) => {
    const res = await api.put(`/inquiries/${id}`, data);
    setInquiries(prev => prev.map(i => i.id === id ? res.data : i));
    if (data.status === 'converted') {
      await fetchAll();
      showToast('✅ Prospect added to Main Client List!', 'success');
    } else {
      showToast('✅ Inquiry updated!', 'success');
    }
    return res.data;
  };

  // Admin
  const updateAdmin = async (data) => {
    const res = await api.put('/admin', data);
    setAdminProfile(res.data);
    const updatedUser = { ...currentUser, name: res.data.name };
    setCurrentUser(updatedUser);
    sessionStorage.setItem('jsc_user', JSON.stringify(updatedUser));
    showToast('✅ Settings saved!', 'success');
    return res.data;
  };

  const getUserName = (id) => {
    if (!id) return '—';
    if (id === 'admin') return adminProfile.name || 'Admin';
    const s = staff.find(x => x.id === id);
    return s ? s.name : 'Unknown';
  };

  return (
    <AppContext.Provider value={{
      currentUser, dbCreds, dbConnected,
      connectDB, login, logout, disconnectDB,
      tasks, clients, staff, inquiries, adminProfile,
      loading, fetchAll, showToast, toasts,
      createTask, updateTask, deleteTask, addQuery, markTaskRead,
      createClient, updateClient, deleteClient, bulkImportClients,
      createStaff, updateStaff,
      createInquiry, updateInquiry,
      updateAdmin, getUserName,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
