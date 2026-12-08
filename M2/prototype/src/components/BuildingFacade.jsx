import { useEffect, useMemo, useRef, useState } from 'react';
import { BUILDINGS, floorLabel, locationsFor } from '../config.js';
import { StateIcon, STATE_WORD } from './StatusBadge.jsx';
import { fmtDate } from '../util.js';

// Signature element: SVG elevation of a residence building, drawn in code.
// Only the requests passed in are shown (the resident's own, R09).

const VW = 760;
const VH = 600;
const TOP = { 3: 70, 2: 170, 1: 270, 0: 370 };
const GROUND = 474;
const FLOORS = [3, 2, 1, 0, -1];
const FLOOR_SIGN = { 3: '3', 2: '2', 1: '1', 0: 'G', '-1': 'B' };
const BUILDING_NO = { b1: '12', b2: '14', b3: '16' };

export function spotFor(floor, location) {
  const f = Number(floor);
  if (f === -1) return { x: 140, y: 500, w: 540, h: 64, kind: 'plant' };
  if (location.startsWith('Room ')) {
    const n = Number(location.slice(-2)) - 1;
    return { x: 74 + n * 80, y: TOP[f] + 20, w: 52, h: 62, kind: 'room' };
  }
  return { x: 560, y: TOP[f] + 20, w: 140, h: 62, kind: f === 0 ? 'laundry' : 'shared' };
}

// Window "mood" from the status
export function moodOf(status) {
  if (!status) return 'off';
  if (status === 'New') return 'reported';
  if (status === 'Awaiting confirmation') return 'check';
  if (status === 'Closed') return 'fixed';
  return 'progress'; // Assigned, Scheduled, Reopened
}

// F6: an urgent request that the head caretaker has not reviewed yet
const isAlarm = (r) => !!r?.urgent && !r.urgent.review && r.status !== 'Closed';

const pct = (v, total) => `${(v / total) * 100}%`;

export default function BuildingFacade({ buildingId, requests, residentRoom, residentBuildingId, mode, picked, litIds = [], onPick, onOpen, coach }) {
  const building = BUILDINGS.find((b) => b.id === buildingId);
  const own = requests.filter((r) => r.buildingId === buildingId);
  const [hover, setHover] = useState(null); // key of spot
  const [pinned, setPinned] = useState(null);
  const wrapRef = useRef(null);

  // close pinned panel on outside click / Escape
  useEffect(() => {
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setPinned(null);
    };
    const onKey = (e) => e.key === 'Escape' && (setPinned(null), setHover(null));
    document.addEventListener('pointerdown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const spots = useMemo(() => {
    const list = [];
    FLOORS.forEach((f) =>
      locationsFor(f).forEach((loc) => {
        const reqs = own.filter((r) => String(r.floor) === String(f) && r.location === loc).sort((a, b) => b.createdAt - a.createdAt);
        const open = reqs.filter((r) => r.status !== 'Closed');
        const shown = open[0] ?? reqs[0] ?? null; // newest open, else newest closed
        list.push({ key: `${f}|${loc}`, floor: f, location: loc, ...spotFor(f, loc), reqs, open, shown, mine: buildingId === residentBuildingId && loc === residentRoom });
      }),
    );
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requests, buildingId, residentRoom, residentBuildingId]);

  const activeKey = pinned ?? hover;
  const active = spots.find((s) => s.key === activeKey) ?? null;
  const pickedKey = picked && picked.buildingId === buildingId ? `${picked.floor}|${picked.location}` : null;

  function activate(s) {
    if (mode === 'pick') onPick?.(s.floor, s.location, buildingId);
    setPinned((p) => (p === s.key ? null : s.key));
  }

  return (
    <section className={`facade ${mode}`} aria-label={`Front view of ${building?.name}`} ref={wrapRef} data-coach={coach}>
      <div className="facade-head">
        <h3>{building?.name}</h3>
        <p className="muted small">{mode === 'pick' ? 'Tap a window or area to choose the place.' : 'Tap a window to see your requests there.'}</p>
      </div>
      <div className="facade-stage">
        <svg viewBox={`0 0 ${VW} ${VH}`} className="facade-svg" role="group" aria-label={`${building?.name}, 5 levels`}>
          <defs>
            <pattern id="earth" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="10" className="earth-line" />
            </pattern>
            <linearGradient id="spill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" className="spill-a" />
              <stop offset="1" className="spill-b" />
            </linearGradient>
          </defs>

          {/* roof: parapet, plant box, antenna */}
          <g className="draw roof">
            <rect x="520" y="26" width="110" height="32" className="wall-dark" />
            <line x1="532" y1="34" x2="532" y2="52" className="detail" />
            <line x1="544" y1="34" x2="544" y2="52" className="detail" />
            <line x1="556" y1="34" x2="556" y2="52" className="detail" />
            <line x1="150" y1="58" x2="150" y2="16" className="detail" />
            <line x1="138" y1="24" x2="162" y2="24" className="detail" />
            <rect x="30" y="54" width="700" height="16" className="parapet" />
          </g>

          {/* facade body with panel joints */}
          <rect x="40" y="70" width="680" height={GROUND - 70} className="wall draw" />
          {[170, 270, 370].map((y) => (
            <line key={y} x1="40" x2="720" y1={y} y2={y} className="slab" />
          ))}
          {[200, 380, 540].map((x) => (
            <line key={x} x1={x} x2={x} y1="70" y2={GROUND} className="joint" />
          ))}

          {/* floor signs on the left edge */}
          {FLOORS.map((f) => (
            <g key={f} className={`floor-sign ${active && active.floor === f ? 'on' : ''}`}>
              <rect x="4" y={(f === -1 ? 500 : TOP[f] + 30) - 2} width="28" height="40" rx="2" />
              <text x="18" y={(f === -1 ? 500 : TOP[f] + 30) + 27} textAnchor="middle">
                {FLOOR_SIGN[f]}
              </text>
            </g>
          ))}

          {/* ground floor details: office windows, entrance, house plate */}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={74 + i * 80} y={TOP[0] + 26} width="52" height="50" className="glass dim" />
          ))}
          <rect x="324" y="388" width="70" height="86" className="door" />
          <line x1="359" y1="388" x2="359" y2="474" className="detail" />
          <rect x="314" y="380" width="90" height="8" className="canopy" />
          <g className="houseplate">
            <rect x="410" y="398" width="96" height="40" rx="3" />
            <rect x="413" y="401" width="90" height="34" rx="2" className="inner" />
            <text x="458" y="417" textAnchor="middle" className="hp-no">
              Nr. {BUILDING_NO[buildingId]}
            </text>
            <text x="458" y="430" textAnchor="middle" className="hp-name">
              {building?.name}
            </text>
          </g>

          {/* ground line and basement cut-away */}
          <rect x="0" y={GROUND} width={VW} height={VH - GROUND} fill="url(#earth)" className="earth" />
          <rect x="120" y="488" width="580" height="88" className="cellar" />
          <line x1="0" x2={VW} y1={GROUND} y2={GROUND} className="ground" />


          {/* light spill under lit windows */}
          {spots
            .filter((s) => s.shown && s.kind !== 'plant' && moodOf(s.shown.status) !== 'off')
            .map((s) => (
              <rect key={`spill-${s.key}`} x={s.x - 4} y={s.y + s.h} width={s.w + 8} height="16" fill="url(#spill)" className={`spill m-${moodOf(s.shown.status)}`} />
            ))}

          {/* interactive windows and areas */}
          {spots.map((s) => {
            const mood = moodOf(s.shown?.status);
            const anim = s.shown && litIds.includes(s.shown.id);
            const label = `${floorLabel(s.floor)}, ${s.location}${s.mine ? ' (your room)' : ''}. ${s.shown ? STATE_WORD[s.shown.status] : 'No requests from you'}`;
            return (
              <g
                key={`${s.key}|${s.shown ? s.shown.id + s.shown.statusChangedAt : ''}`}
                className={`win k-${s.kind} m-${mood} ${s.mine ? 'mine' : ''} ${pickedKey === s.key ? 'picked' : ''} ${activeKey === s.key ? 'active' : ''} ${anim ? 'anim' : ''} ${s.shown?.priority === 'Urgent' && mood !== 'fixed' ? 'urgent' : ''} ${isAlarm(s.shown) ? 'alarm' : ''}`}
                role="button"
                tabIndex={0}
                aria-label={label}
                aria-pressed={pickedKey === s.key || undefined}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(s.key)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && setHover((h) => (h === s.key ? null : h))}
                onFocus={() => setHover(s.key)}
                onBlur={() => setHover((h) => (h === s.key ? null : h))}
                onClick={() => activate(s)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    activate(s);
                  }
                }}
              >
                <rect x={s.x} y={s.y} width={s.w} height={s.h} className="glass" />
                {s.kind === 'plant' ? (
                  <text x={s.x + 16} y={s.y + s.h - 14} className="area-label">
                    Plant room
                  </text>
                ) : (
                  <>
                    <line x1={s.x + s.w / 2} x2={s.x + s.w / 2} y1={s.y} y2={s.y + s.h} className="mullion" />
                    <line x1={s.x} x2={s.x + s.w} y1={s.y + 22} y2={s.y + 22} className="mullion" />
                    {s.kind !== 'room' && (
                      <text x={s.x + 8} y={s.y + s.h - 8} className="area-label">
                        {s.kind === 'laundry' ? 'Laundry' : s.location === 'Common room' ? 'Common room' : 'Kitchen'}
                      </text>
                    )}
                  </>
                )}
                <rect x={s.x} y={s.y} width={s.w} height={s.h} className="frame" />
                {mood === 'progress' && <circle cx={s.x + s.w - 9} cy={s.y + 9} r="5" className="repair-light" />}
                {s.mine && <path d={`M${s.x + s.w / 2 - 7} ${s.y - 10} h14 l-7 8 z`} className="you-marker" />}
              </g>
            );
          })}
          {/* pipes drawn last so they read through the plant room window */}
          <g className="pipes" pointerEvents="none" aria-hidden="true">
            <path d="M600 498 v20 h60 v40" />
            <path d="M620 498 v40 h-200 v20" />
            <circle cx="300" cy="534" r="20" />
            <line x1="300" y1="514" x2="300" y2="494" />
          </g>
        </svg>

        {/* HTML overlay: hanging status tags (readable at any size) */}
        <div className="facade-overlay" aria-hidden="true">
          {spots
            .filter((s) => s.shown && (s.open.length > 0 || litIds.includes(s.shown.id)))
            .map((s) => (
              <span
                key={`tag-${s.key}-${s.shown.id}-${s.shown.statusChangedAt}`}
                className={`hang-tag m-${moodOf(s.shown.status)} ${isAlarm(s.shown) ? 'alarm' : ''} ${litIds.includes(s.shown.id) ? 'anim' : ''}`}
                style={{ left: pct(s.x + s.w - 6, VW), top: pct(s.y + s.h - 4, VH) }}
              >
                <StateIcon status={s.shown.status} size={12} />
                {isAlarm(s.shown) ? 'Urgent' : STATE_WORD[s.shown.status]}
              </span>
            ))}
        </div>

        {active && (
          <div
            className={`spot-panel ${active.x > VW * 0.55 ? 'left' : ''} ${active.y > VH * 0.6 ? 'up' : ''}`}
            style={{ left: pct(active.x > VW * 0.55 ? active.x + active.w : active.x, VW), top: pct(active.y > VH * 0.6 ? active.y : active.y + active.h, VH) }}
            role="dialog"
            aria-label={`${active.location}, ${floorLabel(active.floor)}`}
          >
            <p className="spot-title">
              {active.location}
              {active.mine && <span className="you"> your room</span>}
            </p>
            <p className="small muted">{floorLabel(active.floor)}</p>
            {active.open.length === 0 ? (
              <p className="small">{mode === 'pick' ? 'You have no open request here.' : 'No open requests from you here.'}</p>
            ) : (
              <ul className="spot-list">
                {active.open.map((r) => (
                  <li key={r.id}>
                    <button className="link" onClick={() => onOpen?.(r.id)} tabIndex={mode === 'track' ? 0 : -1}>
                      {r.ref}
                    </button>{' '}
                    <span className="small">
                      {STATE_WORD[r.status]}, since {fmtDate(r.statusChangedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {mode === 'pick' && pickedKey === active.key && <p className="small chosen">Chosen for your report.</p>}
          </div>
        )}
      </div>
      <ul className="legend">
        <li>
          <span className="sw m-reported" /> Reported
        </li>
        <li>
          <span className="sw m-progress" /> Work in progress
        </li>
        <li>
          <span className="sw m-check" /> Check the repair
        </li>
        <li>
          <span className="sw m-fixed" /> Fixed
        </li>
      </ul>
    </section>
  );
}
