// Visual identity of F6: the fire-alarm world.
// Break-glass call box, warning signs, the caretaker's alarm panel and its dials. All drawn in code.
import { useLayoutEffect } from 'react';
import { BUILDINGS, HAZARDS, REVIEW_MINUTES, ESCALATE_MINUTES, floorLabel, locationsFor, isOpen } from '../config.js';
import { fmtDateTime } from '../util.js';
import { spotFor } from './BuildingFacade.jsx';
import { useNow, fmtLeft } from './Urgent.jsx';
import ReqTag from './ReqTag.jsx';
import Icon from './Icon.jsx';

const MIN = 60e3;

// Turns the whole page alarm red while an emergency screen is open.
export function useRedRoom(active) {
  useLayoutEffect(() => {
    if (!active) return undefined;
    document.documentElement.dataset.room = 'red';
    return () => {
      delete document.documentElement.dataset.room;
    };
  }, [active]);
}

export function NewFlag() {
  return <span className="newflag">New in version 2</span>;
}

// ---------------------------------------------------------------- warning signs
const GLYPH = {
  gas: <path d="M36 72c-5 0-8-3-8-7s3-7 7-7c1-6 6-9 11-9 6 0 10 4 11 9h2c6 0 10 3 10 7s-4 7-9 7z" />,
  fire: <path d="M50 38c2 8 13 12 13 23 0 8-6 13-13 13s-13-5-13-13c0-6 4-9 6-14 2 3 3 4 4 6 3-4 4-9 3-15z" />,
  water: <path d="M50 38c6 9 12 15 12 23a12 12 0 0 1-24 0c0-8 6-14 12-23z" />,
  electric: <path d="M54 36 38 59h9l-4 17 18-25H51z" />,
  other: <path d="M46 38h8l-2 22h-4zM50 64a4.5 4.5 0 1 0 .1 0z" />,
};
export function HazardSign({ id, size = 56 }) {
  return (
    <svg className="sign" width={size} height={size * 0.9} viewBox="0 0 100 90" aria-hidden="true" focusable="false">
      <path d="M50 8 93 82H7z" className="sign-tri" />
      <g className="sign-glyph">{GLYPH[id] ?? GLYPH.other}</g>
    </svg>
  );
}

// ---------------------------------------------------------------- R16: the call box
export function UrgentChoice({ urgent, onChange }) {
  return (
    <fieldset data-coach="urgent-choice">
      <legend>
        Is it urgent? <ReqTag ids="R16" /> <NewFlag />
      </legend>
      <div className="callbox-row">
        <label className={`callopt calm ${urgent ? '' : 'on'}`}>
          <input type="radio" name="urgent" value="no" checked={!urgent} onChange={() => onChange(false)} />
          <Icon name="key" size={40} />
          <span>
            <strong>Not urgent</strong>
            <span className="hint">A normal visit is fine</span>
          </span>
        </label>
        <label className={`callopt alarmbox ${urgent ? 'on' : ''}`}>
          <input type="radio" name="urgent" value="yes" checked={urgent} onChange={() => onChange(true)} />
          <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            <rect x="4" y="4" width="92" height="92" rx="8" className="cb-case" />
            <rect x="18" y="18" width="64" height="64" rx="3" className="cb-glass" />
            <path d="M23 50h10M28 44l6 6-6 6M77 50H67M72 44l-6 6 6 6" className="cb-arrow" />
            <circle cx="50" cy="50" r="12" className="cb-button" />
            <path pathLength="1" d="M50 50 20 24M50 50 37 19M50 50 80 25M50 50 81 60M50 50 63 81M50 50 27 80M33 35l6-8 9 6M66 37l9 11-10 9M42 66l-9 2" className="cb-crack" />
          </svg>
          <span>
            <strong>{urgent ? 'Alarm raised' : 'It is urgent'}</strong>
            <span className="hint">{urgent ? 'Send the report to alert the head caretaker' : 'Press to raise the alarm'}</span>
          </span>
        </label>
      </div>
    </fieldset>
  );
}

// ---------------------------------------------------------------- R20: choose the hazard by its sign
export function HazardChoice({ hazard, onChange }) {
  return (
    <fieldset className="slide-in">
      <legend>
        Is anyone in danger? <ReqTag ids="R20" />
      </legend>
      <div className="tiles">
        <label className={`tile ${hazard === '' ? 'on' : ''}`}>
          <input type="radio" name="hazard" value="" checked={hazard === ''} onChange={() => onChange('')} />
          <Icon name="check" size={44} />
          <span>No danger</span>
        </label>
        {HAZARDS.map((h) => (
          <label key={h.id} className={`tile ${hazard === h.id ? 'on' : ''}`}>
            <input type="radio" name="hazard" value={h.id} checked={hazard === h.id} onChange={() => onChange(h.id)} />
            <HazardSign id={h.id} />
            <span>{h.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// ---------------------------------------------------------------- R19: dial and stages
export function Dial({ r }) {
  const now = useNow();
  const u = r.urgent;
  const stage = u.escalatedAt ? 'escalated' : u.remindedAt ? 'reminded' : 'wait';
  const total = (stage === 'reminded' ? ESCALATE_MINUTES : REVIEW_MINUTES) * MIN;
  const left = stage === 'escalated' ? 0 : (stage === 'reminded' ? u.remindedAt : u.flaggedAt) + total - now;
  const frac = Math.max(0, Math.min(1, left / total));
  const words = { wait: 'until a reminder is sent', reminded: 'until it goes to management', escalated: 'Management was told' }[stage];
  return (
    <div className={`dial ${stage}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <circle cx="60" cy="60" r="50" className="dial-back" />
        <circle cx="60" cy="60" r="50" pathLength="1" className="dial-left" style={{ strokeDashoffset: 1 - frac }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1="60" y1="2" x2="60" y2="18" className="dial-tick" transform={`rotate(${i * 72} 60 60)`} />
        ))}
        <text x="60" y="71" textAnchor="middle">
          {stage === 'escalated' ? 'Late' : fmtLeft(left)}
        </text>
      </svg>
      <p>
        {stage !== 'escalated' && <span className="visually-hidden">About {Math.max(0, Math.ceil(left / MIN))} minutes </span>}
        {words}
      </p>
    </div>
  );
}

export function StageTrack({ r }) {
  const u = r.urgent;
  const steps = [
    { name: 'Reported', at: u.flaggedAt },
    { name: 'Reminder', at: u.remindedAt },
    { name: 'Management', at: u.escalatedAt },
    { name: 'Reviewed', at: u.review?.at },
  ];
  return (
    <ol className="stages" aria-label="What happened to this alarm">
      {steps.map((s) => (
        <li key={s.name} className={s.at ? 'done' : ''}>
          <strong>{s.name}</strong>
          <span>{s.at ? fmtDateTime(s.at).split(', ').pop() : 'Not yet'}</span>
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------- the alarm panel: where is it?
const alarmState = (r) => (r.urgent.review ? 'reviewed' : r.urgent.escalatedAt ? 'escalated' : r.urgent.remindedAt ? 'reminded' : 'waiting');
const STATE_TEXT = { waiting: 'Waiting for review', reminded: 'Reminder sent', escalated: 'Sent to management', reviewed: 'Reviewed' };

// Each state has its own shape as well as its own colour.
function Led({ state, x = 0, y = 0, size: s = 26 }) {
  return (
    <g className={`led ${state}`} transform={`translate(${x} ${y})`}>
      {state === 'waiting' && <circle r={s} className="led-halo" />}
      {state === 'waiting' && <circle r={s * 0.75} />}
      {state === 'reminded' && <path d={`M0 ${-s} ${s} ${s * 0.75}H${-s}z`} />}
      {state === 'escalated' && <rect x={-s * 0.75} y={-s * 0.75} width={s * 1.5} height={s * 1.5} />}
      {state === 'reviewed' && <path d={`M${-s * 0.8} 0 ${-s * 0.2} ${s * 0.6} ${s * 0.9} ${-s * 0.6}`} className="led-tick" />}
    </g>
  );
}

export function AlarmPanel({ requests }) {
  const list = requests.filter((r) => r.urgent && isOpen(r));
  const show = (ref) => {
    const el = document.querySelector(`[data-req="${ref}"]`);
    el?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  };
  return (
    <section className="panel" aria-label="Alarm panel">
      {BUILDINGS.map((b) => {
        const here = list.filter((r) => r.buildingId === b.id);
        return (
          <div key={b.id} className={`house ${here.some((r) => !r.urgent.review) ? 'hot' : ''}`}>
            <svg viewBox="0 40 760 560" aria-hidden="true" focusable="false">
              <path d="M30 70h700M40 70v404h680V70M0 474h760M40 170h680M40 270h680M40 370h680M120 488h580v88H120z" className="house-line" />
              {b.floors
                .flatMap((f) => locationsFor(f).map((l) => ({ k: f + l, ...spotFor(f, l) })))
                .map((s) => (
                  <rect key={s.k} x={s.x} y={s.y} width={s.w} height={s.h} className="house-win" />
                ))}
              {here.map((r) => {
                const s = spotFor(r.floor, r.location);
                return <Led key={r.id} state={alarmState(r)} x={s.x + s.w / 2} y={s.y + s.h / 2} />;
              })}
            </svg>
            <h3>{b.name}</h3>
            {here.length === 0 && <p>No alarms</p>}
            <ul>
              {here.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => show(r.ref)}>
                    <svg viewBox="-30 -30 60 60" width="22" height="22" aria-hidden="true" focusable="false">
                      <Led state={alarmState(r)} size={22} />
                    </svg>
                    <span>
                      <strong>{r.location.startsWith('Room') ? r.location : `${r.location}, ${floorLabel(r.floor).toLowerCase()}`}</strong>
                      <span>{STATE_TEXT[alarmState(r)]}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
