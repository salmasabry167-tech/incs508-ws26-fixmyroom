import { BUILDINGS, floorLabel, locationsFor } from '../config.js';
import { StateIcon, STATE_WORD } from './StatusBadge.jsx';

const FLOORS = [3, 2, 1, 0, -1];
const floorSign = (f) => (f === -1 ? 'B' : f === 0 ? 'G' : String(f));

// Elevation of one building. Shows ONLY the requests passed in (the resident's own, R09).
// props:
//   buildingId, requests     - the resident's own requests
//   residentRoom             - e.g. "Room 204" (marked as "your room" when buildingId matches)
//   mode                     - 'pick' (click any place to fill the form) or 'track' (click a place with a request)
//   picked                   - { floor, location } currently chosen in the form
//   litIds                   - request ids whose state just changed (the room lights up)
//   onPick(floor, location), onOpen(requestId)
export default function BuildingPlan({ buildingId, requests, residentRoom, residentBuildingId, mode, picked, litIds = [], onPick, onOpen }) {
  const building = BUILDINGS.find((b) => b.id === buildingId);
  const own = requests.filter((r) => r.buildingId === buildingId);

  // newest request per place
  const byPlace = {};
  own.forEach((r) => {
    const k = `${r.floor}|${r.location}`;
    if (!byPlace[k] || byPlace[k].createdAt < r.createdAt) byPlace[k] = r;
  });

  const cellFor = (floor, location) => {
    const req = byPlace[`${floor}|${location}`];
    const isPicked = picked && String(picked.floor) === String(floor) && picked.location === location && picked.buildingId === buildingId;
    const mine = buildingId === residentBuildingId && location === residentRoom;
    const lit = req && litIds.includes(req.id);
    const cls = ['cell', location.startsWith('Room') ? '' : 'shared', mine ? 'mine' : '', isPicked ? 'picked' : '', req ? `s-${req.status.replace(/\s+/g, '-').toLowerCase()}` : '', req?.priority === 'Urgent' ? 'urgent' : '', lit ? 'lit' : ''].filter(Boolean).join(' ');
    const label = location.startsWith('Room') ? location.replace('Room ', '') : location;
    const text = `${floorLabel(floor)}, ${location}${mine ? ' (your room)' : ''}${req ? `: ${STATE_WORD[req.status]}` : ''}`;
    const inner = (
      <>
        <span>{label}</span>
        {req && <StateIcon status={req.status} size={16} />}
      </>
    );
    const key = `${floor}|${location}|${req ? req.id + req.statusChangedAt : ''}`;
    const interactive = mode === 'pick' || (mode === 'track' && req);
    if (!interactive) {
      return (
        <div key={key} className={cls} title={text} role="img" aria-label={text}>
          {inner}
        </div>
      );
    }
    return (
      <button key={key} type="button" className={cls} title={text} aria-label={text} aria-pressed={isPicked || undefined} onClick={() => (mode === 'pick' ? onPick?.(floor, location, buildingId) : onOpen?.(req.id))}>
        {inner}
      </button>
    );
  };

  const notes = [];
  if (mode === 'track') {
    Object.values(byPlace)
      .sort((a, b) => b.createdAt - a.createdAt)
      .forEach((r) => notes.push(r));
  }

  const litFloors = new Set(own.filter((r) => litIds.includes(r.id)).map((r) => r.floor));

  return (
    <section className="plan" aria-label={`Floor plan of ${building?.name}`}>
      <div className="plan-title">
        <h3>{building?.name}</h3>
        <span className="muted small">{mode === 'pick' ? 'Tap a room or area to choose it' : 'Your rooms are marked'}</span>
      </div>
      <div className="plan-body">
        {FLOORS.map((f) => (
          <div key={f} className={`floor ${litFloors.has(f) ? 'lit' : ''}`}>
            <div className="floor-no" title={floorLabel(f)} aria-label={floorLabel(f)}>
              {floorSign(f)}
            </div>
            <div className="floor-cells">
              {locationsFor(f).map((loc) => cellFor(f, loc))}
            </div>
          </div>
        ))}
      </div>
      <ul className="plan-legend">
        <li>
          <StateIcon status="New" /> Reported
        </li>
        <li>
          <StateIcon status="Scheduled" /> Assigned or scheduled
        </li>
        <li>
          <StateIcon status="Awaiting confirmation" /> Check the repair
        </li>
        <li>
          <StateIcon status="Closed" /> Fixed
        </li>
      </ul>
      {mode === 'track' && notes.length > 0 && (
        <ul className="plan-notes">
          {notes.map((r) => (
            <li key={r.id}>
              <StateIcon status={r.status} />
              <span>
                <strong>{r.location}</strong>, {floorLabel(r.floor).toLowerCase()}: {STATE_WORD[r.status]}
              </span>
            </li>
          ))}
        </ul>
      )}
      {mode === 'track' && notes.length === 0 && <p className="muted small plan-notes">No requests in this building yet.</p>}
    </section>
  );
}
