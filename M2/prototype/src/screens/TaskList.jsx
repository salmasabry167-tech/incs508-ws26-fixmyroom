import { useRef, useState } from 'react';
import { useFlip } from '../motion.js';
import Icon, { categoryIcon } from '../components/Icon.jsx';
import Empty from '../components/Empty.jsx';
import { useStore, staffById, residentById, recordRepair, toast } from '../store.js';
import { buildingName } from '../config.js';
import { fmtDateTime, fmtMinutes } from '../util.js';
import ReqTag from '../components/ReqTag.jsx';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge.jsx';
import { UrgentLine } from '../components/Urgent.jsx';

const PRIO_ORDER = { Urgent: 0, High: 1, Normal: 2, Low: 3 };

function RepairForm({ r, defaultName }) {
  const [what, setWhat] = useState('');
  const [minutes, setMinutes] = useState('');
  const [byName, setByName] = useState(defaultName);
  const [errors, setErrors] = useState({});

  function submit(e) {
    e.preventDefault();
    const errs = {};
    if (what.trim().length < 5) errs.what = 'Write what you repaired (at least 5 characters).';
    if (!(Number(minutes) > 0)) errs.minutes = 'Enter the minutes you worked, for example 45.';
    if (!byName.trim()) errs.byName = 'Enter your name.';
    setErrors(errs);
    if (Object.keys(errs).length) return toast('Repair not saved. Fix the marked fields and try again.', 'error', 'Caretaker: repair record');
    recordRepair(r.id, { what, minutes, byName });
  }
  return (
    <form onSubmit={submit} className="repair" noValidate>
      <h4>
        Record the repair <ReqTag ids="R10" />
      </h4>
      <label>
        What did you repair?
        <textarea rows={2} value={what} onChange={(e) => setWhat(e.target.value)} className={errors.what ? 'invalid' : ''} />
        {errors.what && <div className="field-error">{errors.what}</div>}
      </label>
      <div className="fields">
        <label>
          Minutes taken
          <input type="number" inputMode="numeric" min="1" value={minutes} onChange={(e) => setMinutes(e.target.value)} className={errors.minutes ? 'invalid' : ''} />
          {errors.minutes && <div className="field-error">{errors.minutes}</div>}
        </label>
        <label>
          Your name
          <input value={byName} onChange={(e) => setByName(e.target.value)} className={errors.byName ? 'invalid' : ''} />
          {errors.byName && <div className="field-error">{errors.byName}</div>}
        </label>
      </div>
      <button type="submit">Save repair</button>
    </form>
  );
}

// F4 (caretaker / contractor side) - record the repair (R10)
export default function TaskList({ userId }) {
  const { data } = useStore();
  const me = staffById(userId);
  const tasks = data.requests
    .filter((r) => r.assigneeId === userId && r.status !== 'Closed')
    .sort((a, b) => (PRIO_ORDER[a.priority] ?? 9) - (PRIO_ORDER[b.priority] ?? 9));
  const listRef = useRef(null);
  useFlip(listRef, [data, userId]);
  const done = data.requests.filter((r) => r.assigneeId === userId && r.status === 'Closed').length;

  return (
    <div className="stack">
      <section className="sheet stack-s">
        <h1 className="display">{me.type === 'contractor' ? 'My jobs' : 'My tasks'}</h1>
        <p className="intro">
          {me.name}: {tasks.length} open, {done} done. The most urgent job is first.
        </p>
      </section>
      {tasks.length === 0 && (
        <div className="sheet">
          <Empty kind="hook" title="No keys on your ring" text="Nothing is assigned to you right now. New jobs appear here when the head caretaker hangs a key on your hook." />
        </div>
      )}
      <div className="stack" ref={listRef} data-coach="tasks">
      {tasks.map((r) => (
        <article key={r.id} data-flip={r.id} className={`task p-${r.priority ? r.priority.toLowerCase() : 'none'} ${r.urgent ? 'flagged' : ''}`}>
          <div className="between">
            <span className="ref">{r.ref}</span>
            <span className="row">
              <PriorityBadge priority={r.priority} /> <StatusBadge status={r.status} />
            </span>
          </div>
          <h3>
            <Icon name={categoryIcon(r.category)} size={24} /> {r.location}, {buildingName(r.buildingId)}
          </h3>
          <UrgentLine r={r} />
          <p>{r.description}</p>
          <p className="small muted">
            {r.category}, reported by {residentById(r.residentId)?.name}. {r.scheduledAt ? `Visit: ${fmtDateTime(r.scheduledAt)}.` : 'No visit planned yet.'}
          </p>
          {r.photo && <img className="thumb" src={r.photo} alt="Photo from the resident" />}
          {r.repair && (
            <p className="notice ok small">
              Saved: {r.repair.what}. {fmtMinutes(r.repair.minutes)}, {r.repair.byName}.
            </p>
          )}
          {r.status === 'Awaiting confirmation' ? <p className="notice act small">Repair saved. We are waiting for the resident to confirm.</p> : <RepairForm r={r} defaultName={me.name} />}
        </article>
      ))}
      </div>
    </div>
  );
}
