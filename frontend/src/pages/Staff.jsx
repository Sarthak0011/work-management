import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

export default function Staff({ navigate }) {
  const { staff, createStaff, updateStaff, showToast } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editStaff, setEditStaff] = useState(null);

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Staff Management</div>
          <div className="page-sub">Manage team access</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-small" onClick={() => navigate('dashboard')}>🏠 Dashboard</button>
          <button className="btn" onClick={() => { setEditStaff(null); setShowForm(true); }}>+ Add Staff</button>
        </div>
      </div>

      <table>
        <thead>
          <tr><th>Name</th><th>Role</th><th>Password</th><th>Contact</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {staff.length === 0
            ? <tr><td colSpan={5} className="empty-note">No staff added.</td></tr>
            : staff.map(s => (
              <tr key={s.id}>
                <td><strong>{s.name}</strong></td>
                <td>{s.role || '—'}</td>
                <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{s.password}</td>
                <td>{s.phone || '—'}</td>
                <td>
                  <button className="btn btn-ghost btn-small" onClick={() => { setEditStaff(s); setShowForm(true); }}>Edit</button>
                </td>
              </tr>
            ))
          }
        </tbody>
      </table>

      {showForm && (
        <Modal onClose={() => setShowForm(false)}>
          <StaffForm staff={editStaff} onClose={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}

function StaffForm({ staff, onClose }) {
  const { createStaff, updateStaff, showToast } = useApp();
  const [form, setForm] = useState({
    name: staff?.name || '',
    role: staff?.role || '',
    password: staff?.password || '',
    phone: staff?.phone || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (staff?.id) await updateStaff(staff.id, form);
      else await createStaff(form);
      onClose();
    } catch {
      showToast('❌ Error saving staff', 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h3>{staff?.id ? 'Edit Staff' : 'Create Staff Login'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Full Name</label>
          <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </div>
        <div className="field">
          <label>Designation</label>
          <input type="text" value={form.role} placeholder="e.g. Senior Auditor" onChange={e => setForm(f => ({ ...f, role: e.target.value }))} />
        </div>
        <div className="field-row">
          <div className="field">
            <label>Password</label>
            <input type="text" required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          </div>
          <div className="field">
            <label>Phone</label>
            <input type="text" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save Staff'}</button>
        </div>
      </form>
    </>
  );
}
