import { useState } from 'react';
import { useStore, assignees, staffById, residentById, setPriority, assignRequest, scheduleRequest } from '../store.js';
import { PRIORITIES, STATUSES, buildingName } from '../config.js';
import { fmtDateTime } from '../util.js';
import ReqTag from '../components/ReqTag.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';

const PRIO_ORDER = { Urgent: 0, High: 1, Normal: 2, Low: 3 };

function toLocalInput(t) {
  if (!t) return '';
  const d = new Date(t);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

// One job = one tagged key (R04 assign, R05 schedule, R06 prioritize)
function KeyTag({ r }) {
  const [when, setWhen] = useState(toLocalInput(r.scheduledAt));
  const res = residentById(r.residentId);
  const all = assignees();
  const p = r.priority ? r.priority.toLowerCase() : 'none';
  return (
    <article className={`key p-${p}`}>
      <div className="between">
        <span className="ref">{r.ref}</span>
        <StatusBadge status={r.status} />
      </div>
      <h4>
        {r.location}, {buildingName(r.buildingId)}
      </h4>
      <p>{r.description}</p>
      <p className="small muted">
        {r.category}, reported by {res?.name} on {fmtDateTime(r.createdAt)}
      </p>
      <div className="key-controls">
        <label>
          Priority <ReqTag ids="R06" />
          <select value={r.priority ?? ''} onChange={(e) => setPriority(r.id, e.target.value)}>
            <option value="">No priority yet</option>
            {PRIORITIES.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Assign to <ReqTag ids="R04" />
          <select value={r.assigneeId ?? ''} onChange={(e) => assignRequest(r.id, e.target.value)}>
            <option value="">Nobody yet</option>
            <optgroup label="Caretakers">
              {all
                .filter((a) => a.type === 'caretaker')
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="External contractors">
              {all
                .filter((a) => a.type === 'contractor')
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </optgroup>
          </select>
        </label>
        <div className="row">
          <label>
            Visit date and time <ReqTag ids="R05" />
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          </label>
          <button className="secondary" onClick={() => scheduleRequest(r.id, when)}>
            Save visit
          </button>
        </div>
        {r.scheduledAt && <p className="small">Visit planned: {fmtDateTime(r.scheduledAt)}</p>}
      </div>
    </article>
  );
}

// F2 - Assigning and scheduling work, shown as a caretaker's key board
export default function AssignSchedule() {
  const { data } = useStore();
  const [status, setStatus] = useState('open');
  const list = data.requests
    .filter((r) => (status === 'open' ? r.status !== 'Closed' : status === 'all' ? true : r.status === status))
    .sort((a, b) => (PRIO_ORDER[a.priority] ?? 9) - (PRIO_ORDER[b.priority] ?? 9) || b.createdAt - a.createdAt);

  const groups = [{ id: '', name: 'Needs a person', needs: true }, ...assignees().map((a) => ({ id: a.id, name: a.name, kind: a.type === 'contractor' ? 'External contractor' : 'Caretaker' }))];

  return (
    <div className="stack">
      <section className="sheet stack-s">
        <div className="between">
          <h2>Key board</h2>
          <label className="row" style={{ flexWrap: 'nowrap' }}>
            Show
            <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: 'auto', marginTop: 0 }}>
              <option value="open">Open requests</option>
              <option value="all">All requests</option>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="intro">Each tag is one job. It hangs under the person who holds it. Most urgent first. Changes save at once and the people involved get an email.</p>
      </section>

      <div className="board">
        {groups.map((g) => {
          const keys = list.filter((r) => (r.assigneeId ?? '') === g.id);
          return (
            <section key={g.id || 'none'} className="hook" aria-label={g.name}>
              <div className={`hook-head ${g.needs ? 'needs' : ''}`}>
                <h3>{g.name}</h3>
                <p className="small">
                  {g.kind ? `${g.kind}, ` : ''}
                  {keys.length} {keys.length === 1 ? 'key' : 'keys'}
                </p>
              </div>
              <div className="rail" aria-hidden="true" />
              {keys.length === 0 && <p className="muted small">{g.needs ? 'Every request has a person.' : 'No keys on this hook.'}</p>}
              {keys.map((r) => (
                <KeyTag key={r.id + r.statusChangedAt} r={r} />
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
