// Shared pieces of F6: emergency and urgent maintenance.
import { useEffect, useState } from 'react';
import { hazardById, buildingName, isOpen } from '../config.js';
import { useStore, respondBy } from '../store.js';
import { fmtDateTime } from '../util.js';
import Icon from './Icon.jsx';
import ReqTag from './ReqTag.jsx';
import { HazardSign } from './Alarm.jsx';

export function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function fmtLeft(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h) return `${h} h ${m} min`;
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

// R20: what to do now. Shown to the resident as soon as a hazard is chosen and after sending.
export function SafetyMessage({ hazard, sent }) {
  const h = hazardById(hazard);
  if (!h) return null;
  return (
    <div className="safety" role="alert">
      <p className="safety-title">
        <HazardSign id={hazard} size={72} />
        <span>
          {h.label}: keep yourself safe <ReqTag ids="R20" />
        </span>
      </p>
      <ol>
        {h.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p>{sent ? 'The head caretaker and the caretakers have been alerted. Do not repair it yourself.' : 'Do this first. Send the report when you are safe. Do not repair it yourself.'}</p>
    </div>
  );
}

// R20: alert on the staff screens until the repair is recorded.
export function HazardAlerts() {
  const { data } = useStore();
  const open = data.requests.filter((r) => r.urgent?.hazard && isOpen(r) && (!r.repair || r.status === 'Reopened'));
  if (!open.length) return null;
  return (
    <section className="hazards" role="alert" aria-label="Safety alerts" data-coach="hazards">
      {open.map((r) => (
        <p key={r.id} className="hazard-row">
          <HazardSign id={r.urgent.hazard} size={52} />
          <span>
            <strong>Safety alert: {hazardById(r.urgent.hazard)?.label}.</strong> {r.location}, {buildingName(r.buildingId)}. {r.ref} <ReqTag ids="R20" />
          </span>
        </p>
      ))}
    </section>
  );
}

// One line about urgency for lists and tags (R16 flag, R18 target).
export function UrgentLine({ r }) {
  const now = useNow();
  const u = r.urgent;
  if (!u) return null;
  if (!u.review) {
    if (!isOpen(r)) return null;
    return (
      <p className="urgent-line">
        <Icon name="bell" size={18} /> Flagged urgent. {u.escalatedAt ? 'Escalated to housing management.' : 'Waiting for the head caretaker.'} <ReqTag ids="R16" />
      </p>
    );
  }
  const due = respondBy(r);
  const doneAt = r.repair?.doneAt;
  const late = (doneAt ?? now) > due;
  let text;
  if (doneAt) text = late ? 'Response was later than the target.' : 'Response target met.';
  else if (!isOpen(r)) text = '';
  else text = late ? `Response target missed: ${fmtDateTime(due)}.` : `Respond by ${fmtDateTime(due)} (${fmtLeft(due - now)} left).`;
  return (
    <p className={`urgent-line ${late ? 'late' : 'ontime'}`}>
      <Icon name="bell" size={18} /> {u.review.severity}. {text} <ReqTag ids="R18" />
    </p>
  );
}
