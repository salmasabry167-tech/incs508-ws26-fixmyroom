import { useEffect, useRef, useState } from 'react';
import { useStore, clearEmails } from '../store.js';
import { fmtDateTime } from '../util.js';
import ReqTag from './ReqTag.jsx';

// Simulated outbox: every "email" the system would send appears here.
export default function EmailLog() {
  const { data } = useStore();
  const [open, setOpen] = useState(false);
  const count = useRef(data.emails.length);
  // Opens by itself when a new email is sent, so the demo audience sees it.
  useEffect(() => {
    if (data.emails.length > count.current) setOpen(true);
    count.current = data.emails.length;
  }, [data.emails.length]);
  return (
    <aside className={`emaillog ${open ? 'open' : ''}`}>
      <button className="emaillog-head" onClick={() => setOpen(!open)}>
        Email log ({data.emails.length}) {open ? '▾' : '▴'} <ReqTag ids={['R03']} />
      </button>
      {open && (
        <div className="emaillog-body">
          {data.emails.length === 0 && <p className="muted">No emails sent yet.</p>}
          {data.emails.map((m) => (
            <div key={m.id} className={`mail ${m.status}`}>
              <div className="mail-top">
                <strong>{m.subject}</strong>
                <span className="state">{m.status === 'sent' ? 'Sent' : 'Not sent'}</span>
              </div>
              <div className="muted small">
                To: {m.to} · {fmtDateTime(m.at)}
              </div>
              <div className="small">{m.body}</div>
            </div>
          ))}
          {data.emails.length > 0 && (
            <button className="link" onClick={clearEmails}>
              Clear log
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
