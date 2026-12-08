import { useEffect, useRef, useState } from 'react';
import { useStore, clearEmails } from '../store.js';
import { fmtDateTime } from '../util.js';
import ReqTag from './ReqTag.jsx';
import Icon from './Icon.jsx';
import Empty from './Empty.jsx';

// Simulated outbox: every "email" the system would send appears here, with the action that caused it.
export default function EmailLog() {
  const { data } = useStore();
  const [open, setOpen] = useState(false);
  const count = useRef(data.emails.length);
  const mountedAt = useRef(Date.now());
  // Opens by itself when a new email is sent, so the demo audience sees it.
  // It folds away again after a few seconds unless the user is reading it (hover/focus) or opened it.
  const auto = useRef(null);
  const [holding, setHolding] = useState(false);
  useEffect(() => {
    if (data.emails.length > count.current) {
      setOpen((o) => (o === 'pinned' ? o : true));
      clearTimeout(auto.current);
      auto.current = setTimeout(() => setOpen((o) => (o === 'pinned' ? o : false)), 6000);
    }
    count.current = data.emails.length;
  }, [data.emails.length]);
  useEffect(() => () => clearTimeout(auto.current), []);
  const shown = open || holding;
  return (
    <aside className={`emaillog ${shown ? 'open' : ''}`} data-coach="emaillog" aria-label="Email log" onPointerEnter={() => open && setHolding(true)} onPointerLeave={() => setHolding(false)} onFocus={() => open && setHolding(true)} onBlur={() => setHolding(false)}>
      <button className="emaillog-head" onClick={() => {
          if (shown) {
            setOpen(false);
            setHolding(false);
          } else setOpen('pinned');
        }} aria-expanded={!!shown}>
        <Icon name="mail" size={18} /> Email log ({data.emails.length}) <ReqTag ids={['R03']} />
      </button>
      {shown && (
        <div className="emaillog-body">
          {data.emails.length === 0 && <Empty kind="mail" small text="No emails yet. Emails appear here when a report is sent or a request changes." />}
          {data.emails.map((m) => (
            <div key={m.id} className={`mail ${m.status} ${m.at > mountedAt.current ? 'fresh' : ''}`}>
              {m.source && <p className="mail-src">From: {m.source}</p>}
              <div className="mail-top">
                <strong>{m.subject}</strong>
                <span className={`state ${m.status === 'sent' ? '' : 'st-failed'}`}>{m.status === 'sent' ? 'Sent' : 'Not sent'}</span>
              </div>
              <p className="muted small">
                To {m.to}, {fmtDateTime(m.at)}
              </p>
              <p className="small">{m.body}</p>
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
