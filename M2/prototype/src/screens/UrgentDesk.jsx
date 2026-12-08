import { useRef, useState } from 'react';
import { useStore, assignees, residentById, reviewUrgent, assignRequest, respondBy, skipReviewTime, toast } from '../store.js';
import { PRIORITIES, SEVERITIES, buildingName, hazardById, isOpen } from '../config.js';
import { fmtDateTime } from '../util.js';
import { useFlip } from '../motion.js';
import ReqTag from '../components/ReqTag.jsx';
import Icon, { categoryIcon } from '../components/Icon.jsx';
import Empty from '../components/Empty.jsx';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge.jsx';
import { UrgentLine, useNow } from '../components/Urgent.jsx';
import { AlarmPanel, Dial, StageTrack, HazardSign, NewFlag, useRedRoom } from '../components/Alarm.jsx';

function Head({ r }) {
  return (
    <>
      <div className="between">
        <span className="ref">{r.ref}</span>
        <StatusBadge status={r.status} />
      </div>
      <h3>
        <Icon name={categoryIcon(r.category)} size={24} /> {r.location}, {buildingName(r.buildingId)}
      </h3>
      {r.urgent.hazard && (
        <p className="hazard-chip">
          <HazardSign id={r.urgent.hazard} size={40} /> Safety hazard: {hazardById(r.urgent.hazard)?.label}
        </p>
      )}
      <p>{r.description}</p>
      <p className="small muted">
        Reported by {residentById(r.residentId)?.name} on {fmtDateTime(r.createdAt)}
      </p>
    </>
  );
}

// R17: the head caretaker confirms severity and priority.
function ReviewCard({ r }) {
  const [severity, setSeverity] = useState('');
  const [priority, setPriority] = useState(r.priority ?? 'Urgent');
  const [error, setError] = useState('');
  function submit(e) {
    e.preventDefault();
    if (!severity) {
      setError('Choose how severe it is.');
      toast('Not confirmed. Choose how severe it is.', 'error', 'Urgent desk');
      return;
    }
    reviewUrgent(r.id, { severity, priority });
  }
  return (
    <article className={`alarm ${r.urgent.hazard ? 'danger' : ''}`} data-flip={r.id} data-req={r.ref} tabIndex={-1} aria-label={`Urgent request ${r.ref}`}>
      <div className="alarm-side">
        <Dial r={r} /> <ReqTag ids="R19" />
      </div>
      <div className="alarm-body">
        <Head r={r} />
        <StageTrack r={r} />
        <form onSubmit={submit} className="form" noValidate>
          <fieldset className={error ? 'invalid' : ''}>
            <legend>
              How severe is it? <ReqTag ids={['R17', 'R18']} />
            </legend>
            <div className="sevkeys">
              {SEVERITIES.map((s) => (
                <label key={s.id} className={`sevkey ${severity === s.id ? 'on' : ''}`}>
                  <input
                    type="radio"
                    name={`sev-${r.id}`}
                    value={s.id}
                    checked={severity === s.id}
                    onChange={() => {
                      setSeverity(s.id);
                      setError('');
                    }}
                  />
                  <strong>{s.id}</strong>
                  <span className="sev-hours">
                    <span className="visually-hidden">respond within </span>
                    {s.hours} h
                  </span>
                  <span className="hint">{s.help}</span>
                </label>
              ))}
            </div>
            {error && <div className="field-error">{error}</div>}
          </fieldset>
          <label>
            Priority <ReqTag ids="R17" />
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <button type="submit">Confirm severity and priority</button>
        </form>
      </div>
    </article>
  );
}

// R18: how much of the response time is used up
function ResponseBar({ r }) {
  const now = useNow();
  const due = respondBy(r);
  const used = Math.max(0, Math.min(1, ((r.repair?.doneAt ?? now) - r.urgent.flaggedAt) / (due - r.urgent.flaggedAt)));
  return (
    <div className={`respbar ${used >= 1 ? 'late' : ''}`} aria-hidden="true">
      <span style={{ transform: `scaleX(${used})` }} />
    </div>
  );
}

function RunningCard({ r }) {
  return (
    <article className="running" data-flip={r.id} data-req={r.ref} tabIndex={-1} aria-label={`Reviewed request ${r.ref}`}>
      <div className="stack-s">
        <Head r={r} />
      </div>
      <div className="stack-s">
        <UrgentLine r={r} />
        <ResponseBar r={r} />
        <p>
          Priority: <PriorityBadge priority={r.priority} />
        </p>
        <label>
          Assign to <ReqTag ids="R04" />
          <select value={r.assigneeId ?? ''} onChange={(e) => assignRequest(r.id, e.target.value)}>
            <option value="">Nobody yet</option>
            {assignees().map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </article>
  );
}

// F6 - Emergency and urgent maintenance, head caretaker side (R17, R18, R19)
export default function UrgentDesk() {
  const { data } = useStore();
  useRedRoom(true);
  const ref = useRef(null);
  useFlip(ref, [data]);
  const urgent = data.requests.filter((r) => r.urgent && isOpen(r));
  // hazards first, then the one waiting longest
  const waiting = urgent.filter((r) => !r.urgent.review).sort((a, b) => !!b.urgent.hazard - !!a.urgent.hazard || a.urgent.flaggedAt - b.urgent.flaggedAt);
  const running = urgent.filter((r) => r.urgent.review).sort((a, b) => a.urgent.flaggedAt - b.urgent.flaggedAt);
  return (
    <div className="stack redroom" ref={ref}>
      <header className="board-head">
        <div>
          <h1 className="display">Urgent desk</h1>
          <NewFlag />
          <p className="hero-line">
            {waiting.length === 0 ? 'No urgent request is waiting for you.' : waiting.length === 1 ? '1 urgent request is waiting for your review.' : `${waiting.length} urgent requests are waiting for your review.`}
          </p>
        </div>
        <button className="secondary" onClick={skipReviewTime}>
          Demo: skip 5 minutes
        </button>
      </header>

      <AlarmPanel requests={data.requests} />

      <section className="stack-s" data-coach="urgent-review">
        <h2>Waiting for review</h2>
        {waiting.length === 0 && (
          <div className="sheet">
            <Empty kind="allheld" title="All reviewed" text="When a resident flags a request as urgent, it appears here with a 5-minute clock." />
          </div>
        )}
        <div className="alarms">
          {waiting.map((r) => (
            <ReviewCard key={r.id} r={r} />
          ))}
        </div>
      </section>

      <section className="stack-s" data-coach="urgent-running">
        <h2>
          Reviewed, response target running <ReqTag ids="R18" />
        </h2>
        {running.length === 0 && <p className="muted">Nothing here yet. Confirm a request above to start its response target.</p>}
        <div className="stack-s">
          {running.map((r) => (
            <RunningCard key={r.id} r={r} />
          ))}
        </div>
      </section>
    </div>
  );
}
