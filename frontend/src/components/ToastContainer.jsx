import { useApp } from '../context/AppContext';
import { useEffect } from 'react';

export default function ToastContainer() {
  const { toasts } = useApp();
  return (
    <div id="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast${t.type ? ' toast-' + t.type : ''}`} dangerouslySetInnerHTML={{ __html: t.msg }} />
      ))}
    </div>
  );
}
