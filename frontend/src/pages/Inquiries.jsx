import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

export default function Inquiries({ navigate }) {
  const { inquiries, createInquiry, updateInquiry, showToast } = useApp();
  const [filter, setFilter] = useState('pending');
  const [showForm, setShowForm] = useState(false);
  const [editInquiry, setEditInquiry] = useState(null);

  const list = inquiries.filter(i => i.status === filter);

  const quickConvert = async (id) => {
    const inq = inquiries.find(i => i.id === id);
    if (inq && inq.status !== 'converted') {
      await updateInquiry(id, { ...inq, status: 'converted' });
    }
  };

  const quickFail = async (id) => {
    const inq = inquiries.find(i => i.id === id);
    if (inq && inq.status !== 'failed') {
      await updateInquiry(id, { ...inq, status: 'failed' });
      showToast('Inquiry Closed. 😢', 'warn');
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Inquiries</div>
          <div className="page-sub">Track potential clients and quotations</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-small" onClick={() => navigate('dashboard')}>🏠 Dashboard</button>
          <button className="btn" onClick={() => { setEditInquiry(null); setShowForm(true); }}>+ New Inquiry</button>
        </div>
      </div>

      <div className="tab-bar" style={{ marginBottom: 14 }}>
        {['pending', 'converted', 'failed'].map(f => (
          <button key={f} className={`tab-btn${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'pending' ? 'Pending Inquiries' : f === 'converted' ? 'Converted to Client' : 'Failed / Closed'}
          </button>
        ))}
      </div>

      <table>
        <thead>
          <tr><th>Prospect Name</th><th>Contact Details</th><th>Quotation Amount</th><th>Notes</th><th>Action</th></tr>
        </thead>
        <tbody>
          {list.length === 0
            ? <tr><td colSpan={5} className="empty-note">No inquiries found in this category.</td></tr>
            : list.map(i => (
              <tr key={i.id}>
                <td><strong>{i.name}</strong></td>
                <td>
                  {i.contact}<br />
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{i.email || ''}</span>
                </td>
                <td style={{ fontWeight: 700, color: 'var(--success)' }}>₹{i.amount || '0'}</td>
                <td>{i.notes || '—'}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    {filter === 'pending' && (
                      <>
                        <button className="btn btn-ghost btn-small" style={{ fontSize: 16, padding: '2px 6px' }} title="Convert to Client" onClick={() => quickConvert(i.id)}>😊</button>
                        <button className="btn btn-ghost btn-small" style={{ fontSize: 16, padding: '2px 6px' }} title="Mark Failed/Closed" onClick={() => quickFail(i.id)}>😢</button>
                      </>
                    )}
                    <button className="btn btn-ghost btn-small" onClick={() => { setEditInquiry(i); setShowForm(true); }}>Edit</button>
                  </div>
                </td>
              </tr>
            ))
          }
        </tbody>
      </table>

      {showForm && (
        <Modal onClose={() => setShowForm(false)}>
          <InquiryForm inquiry={editInquiry} onClose={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}

function InquiryForm({ inquiry, onClose }) {
  const { createInquiry, updateInquiry, showToast } = useApp();
  const [form, setForm] = useState({
    name: inquiry?.name || '',
    contact: inquiry?.contact || '',
    email: inquiry?.email || '',
    amount: inquiry?.amount || '',
    notes: inquiry?.notes || '',
    status: inquiry?.status || 'pending',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (inquiry?.id) await updateInquiry(inquiry.id, form);
      else await createInquiry(form);
      onClose();
    } catch {
      showToast('❌ Error saving inquiry', 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h3>{inquiry?.id ? 'Manage Inquiry' : 'New Inquiry'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Prospect / Business Name</label>
          <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </div>
        <div className="field-row">
          <div className="field">
            <label>Contact Number</label>
            <input type="text" required value={form.contact} onChange={e => setForm(f => ({ ...f, contact: e.target.value }))} />
          </div>
          <div className="field">
            <label>Email Address</label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Quotation Amount (₹)</label>
            <input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
          </div>
          <div className="field">
            <label>Inquiry Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              <option value="pending">Pending</option>
              <option value="converted">Converted (Move to Clients)</option>
              <option value="failed">Failed / Closed</option>
            </select>
          </div>
        </div>
        <div className="field">
          <label>Notes / Requirements</label>
          <textarea rows={3} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save Inquiry'}</button>
        </div>
      </form>
    </>
  );
}
