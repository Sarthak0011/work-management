import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { toProperCase } from '../utils';
import Modal from '../components/Modal';

export default function Clients({ navigate }) {
  const { clients, createClient, updateClient, deleteClient, bulkImportClients, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editClient, setEditClient] = useState(null);

  const filtered = clients.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return c.name?.toLowerCase().includes(q) || (c.pan || '').toLowerCase().includes(q) || (c.gstin || '').toLowerCase().includes(q);
  }).sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  const handleCSVImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      const lines = evt.target.result.split(/\r\n|\n/);
      const clientList = [];
      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(',');
        if (row.length >= 1 && row[0].trim() !== '') {
          clientList.push({
            name: toProperCase((row[0] || '').trim()),
            pan: (row[1] || '').trim().toUpperCase(),
            gstin: (row[2] || '').trim().toUpperCase(),
            phone: (row[3] || '').trim(),
            email: (row[4] || '').trim().toLowerCase(),
          });
        }
      }
      try {
        const added = await bulkImportClients(clientList);
        showToast(`Imported ${added} clients successfully!`, 'success');
      } catch {
        showToast('Import failed', 'danger');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this client?')) return;
    await deleteClient(id);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Clients</div>
          <div className="page-sub">Client master database</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-small" onClick={() => navigate('dashboard')}>🏠 Dashboard</button>
          <button className="btn btn-ghost" onClick={() => document.getElementById('csvImport').click()}>📥 Import CSV</button>
          <input type="file" id="csvImport" accept=".csv" style={{ display: 'none' }} onChange={handleCSVImport} />
          <button className="btn" onClick={() => { setEditClient(null); setShowForm(true); }}>+ New Client</button>
        </div>
      </div>

      <div className="toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search by name, PAN or GSTIN..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <table>
        <thead>
          <tr><th>Name</th><th>PAN / GSTIN</th><th>Contact</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {filtered.length === 0
            ? <tr><td colSpan={4} className="empty-note">No clients found.</td></tr>
            : filtered.map(c => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td style={{ fontSize: 12 }}>
                  {c.pan || '—'}<br />
                  <span style={{ color: 'var(--text-muted)' }}>{c.gstin || ''}</span>
                </td>
                <td style={{ fontSize: 12 }}>
                  {c.phone || '—'}<br />
                  <span style={{ color: 'var(--text-muted)' }}>{c.email || ''}</span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'nowrap', alignItems: 'center' }}>
                    {c.phone
                      ? <button className="btn btn-wa btn-small" onClick={() => window.open(`https://wa.me/91${c.phone.replace(/\D/g, '')}`, '_blank')}>💬</button>
                      : <span style={{ color: 'var(--border-strong)', fontSize: 11 }}>No phone</span>}
                    {c.email
                      ? <button className="btn btn-mail btn-small" onClick={() => window.open(`mailto:${c.email}`, '_blank')}>✉</button>
                      : <span style={{ color: 'var(--border-strong)', fontSize: 11 }}>No email</span>}
                    <button className="btn btn-ghost btn-small" onClick={() => { setEditClient(c); setShowForm(true); }}>✏ Edit</button>
                    <button className="btn btn-ghost btn-small" style={{ color: 'var(--danger)', borderColor: 'var(--danger-light)' }} onClick={() => handleDelete(c.id)}>🗑 Delete</button>
                  </div>
                </td>
              </tr>
            ))
          }
        </tbody>
      </table>

      {showForm && (
        <Modal onClose={() => setShowForm(false)}>
          <ClientForm client={editClient} onClose={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}

function ClientForm({ client, onClose }) {
  const { createClient, updateClient, showToast } = useApp();
  const [form, setForm] = useState({
    name: client?.name || '',
    pan: client?.pan || '',
    gstin: client?.gstin || '',
    phone: client?.phone || '',
    email: client?.email || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (client?.id) await updateClient(client.id, form);
      else await createClient(form);
      onClose();
    } catch {
      showToast('❌ Error saving client', 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h3>{client?.id ? 'Edit Client' : 'Register New Client'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Name</label>
          <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </div>
        <div className="field-row">
          <div className="field">
            <label>PAN</label>
            <input type="text" value={form.pan} onChange={e => setForm(f => ({ ...f, pan: e.target.value.toUpperCase() }))} />
          </div>
          <div className="field">
            <label>GSTIN</label>
            <input type="text" value={form.gstin} onChange={e => setForm(f => ({ ...f, gstin: e.target.value.toUpperCase() }))} />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Phone</label>
            <input type="text" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save Client'}</button>
        </div>
      </form>
    </>
  );
}
