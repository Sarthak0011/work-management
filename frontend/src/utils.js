export function fmtDate(d) {
  if (!d) return '—';
  const dt = new Date(d + 'T00:00:00');
  return isNaN(dt) ? d : dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function daysUntil(d) {
  if (!d) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const dt = new Date(d + 'T00:00:00');
  return Math.round((dt - today) / 86400000);
}

export function toProperCase(str) {
  return str.replace(/\w\S*/g, txt => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function waLink(phone, msg) {
  const clean = (phone || '').replace(/\D/g, '');
  const num = clean.startsWith('91') ? clean : '91' + clean;
  return 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
}

export function taskMsg(task, client, adminName, STAGES) {
  const stage = STAGES.find(s => s.id === task.status) || STAGES[0];
  return `Dear ${client ? client.name : 'Sir/Madam'},\n\nThis is an update regarding your work: ${task.title} (${task.type}).\n\nCurrent Status: ${stage.label}\nDue Date: ${fmtDate(task.due_date)}\n\nFor any queries, please contact us.\n\nRegards,\n${adminName}`;
}

export function dueCell(task) {
  const du = daysUntil(task.due_date);
  if (task.status === 'completed') return { text: '✓ Done', style: { color: 'var(--success)' } };
  if (du === null) return { text: '—', style: {} };
  if (du < 0) return { text: `${Math.abs(du)}d overdue`, style: { color: 'var(--danger)', fontWeight: 700 } };
  if (du === 0) return { text: '⚡ Today', style: { color: '#d97706', fontWeight: 700 } };
  if (du <= 3) return { text: `${du}d left`, style: { color: '#d97706', fontWeight: 600 } };
  return { text: `${du}d`, style: { color: 'var(--text-muted)' } };
}
