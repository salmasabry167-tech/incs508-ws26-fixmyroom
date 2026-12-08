import { useEffect, useState } from 'react';
import { onToast } from '../store.js';

// Toasts arrive from the left edge and say which action caused them.
export default function Toasts() {
  const [items, setItems] = useState([]);
  useEffect(
    () =>
      onToast((t) => {
        setItems((x) => [...x.slice(-3), t]);
        setTimeout(() => setItems((x) => x.map((i) => (i.id === t.id ? { ...i, leaving: true } : i))), 4300);
        setTimeout(() => setItems((x) => x.filter((i) => i.id !== t.id)), 4600);
      }),
    [],
  );
  return (
    <div className="toasts" role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={`toast ${t.type} ${t.leaving ? 'leaving' : ''}`}>
          {t.source && <span className="toast-src">From: {t.source}</span>}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
