import { useEffect, useRef, useState } from 'react';
import { useStore, requestsForResident, lookupByRef, confirmRepair, residentById, staffById, toast } from '../store.js';
import { buildingName } from '../config.js';
import { fmtDateTime, fmtMinutes } from '../util.js';
import ReqTag from '../components/ReqTag.jsx';
import { useFlip } from '../motion.js';
import Empty from '../components/Empty.jsx';
import Icon, { categoryIcon } from '../components/Icon.jsx';
import BuildingFacade from '../components/BuildingFacade.jsx';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge.jsx';
import { SafetyMessage, UrgentLine } from '../components/Urgent.jsx';

const residentRoomFloor = (room) => `floor ${String(room).replace(/\D/g, '').charAt(0)}`;

// F3 - Tracking request status (R07, R08, R09) + resident side of F4 (R11, R12)
export default function MyRequests({ userId }) {
  const { data } = useStore();
  const resident = residentById(userId);
  const mine = requestsForResident(userId); // R09: only own requests are ever loaded
  const [selId, setSelId] = useState(null);
  const [lookup, setLookup] = useState('');
  const [lookupMsg, setLookupMsg] = useState(null);
  const seen = useRef({}); // id -> statusChangedAt already displayed
  const [latency, setLatency] = useState({}); // id -> ms between change and display (R08)
  const listRef = useRef(null);
  useFlip(listRef, [data, userId]);
  const [announce, setAnnounce] = useState('');

  useEffect(() => {
    // R08: measure how long it took until a status change was displayed to this resident.
    const next = {};
    mine.forEach((r) => {
      const prev = seen.current[r.id];
      if (prev !== undefined && prev !== r.statusChangedAt) {
        next[r.id] = Date.now() - r.statusChangedAt;
        toast(`${r.ref} is now: ${r.status}`, 'info', 'Live update');
        setAnnounce(`Status update: ${r.ref} is now ${r.status}.`);
      }
      seen.current[r.id] = r.statusChangedAt;
    });
    if (Object.keys(next).length) setLatency((l) => ({ ...l, ...next }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Note: switching person remounts this screen (App keys <main> by user), so state starts fresh.

  const selected = mine.find((r) => r.id === selId) ?? null;
  const open = mine.filter((r) => r.status !== 'Closed');

  function doLookup(e) {
    e.preventDefault();
    const res = lookupByRef(lookup, userId);
    if (res.error) {
      setLookupMsg({ type: 'error', text: res.error });
      toast(res.error, 'error', 'Find a request');
    } else {
      setLookupMsg(null);
      setSelId(res.request.id);
    }
  }

  return (
    <div className="stack">
      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
      <div className="home">
        <header className="hero" data-coach="home-hero">
          <h1 className="display">{resident.room}</h1>
          <p className="hero-sub">
            {buildingName(resident.buildingId)}, {residentRoomFloor(resident.room)}
          </p>
          <p className="hero-line">
            {open.length === 0 ? 'Nothing is broken that we know of.' : open.length === 1 ? 'You have 1 open request.' : `You have ${open.length} open requests.`}
          </p>
        </header>

        <BuildingFacade coach="facade" buildingId={resident.buildingId} requests={mine} residentRoom={resident.room} residentBuildingId={resident.buildingId} mode="track" litIds={Object.keys(latency)} onOpen={setSelId} />

        <section className="sheet stack-s home-list" data-coach="my-requests">
          <h2>
            My requests <ReqTag ids={['R07', 'R09']} />
          </h2>
          <p className="intro">
            {resident.name}, you see only your own requests. {open.length} open, {mine.length - open.length} fixed.
          </p>
          {mine.length === 0 && <Empty kind="building" title="No requests yet" text={'When something is broken, choose "Report a problem". Your request will light up your window here.'} />}
          <ul className="requests" ref={listRef}>
            {mine.map((r) => (
              <li key={r.id} data-flip={r.id}>
                <button className={`request ${r.id === selId ? 'active' : ''}`} onClick={() => setSelId(r.id)} aria-pressed={r.id === selId}>
                  <span className="between">
                    <span className="ref">{r.ref}</span>
                    <StatusBadge status={r.status} />
                  </span>
                  <span className="small cat">
                    <Icon name={categoryIcon(r.category)} size={18} />
                    <span>
                      <strong>{r.location}</strong>, {r.category.toLowerCase()}
                    </span>
                  </span>
                  <span className="small muted">{r.description}</span>
                  {latency[r.id] != null && (
                    <span className="live">
                      Update shown {(latency[r.id] / 1000).toFixed(2)} s after the change <ReqTag ids="R08" />
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={doLookup} className="stack-s" data-coach="lookup">
            <label>
              Find a request by reference number <ReqTag ids="R09" />
              <span className="hint">Example: FMR-2026-1003. You can only open your own requests.</span>
              <span className="row" style={{ flexWrap: 'nowrap', gap: 8 }}>
                <input value={lookup} onChange={(e) => setLookup(e.target.value)} placeholder="FMR-2026-1003" />
                <button type="submit" className="secondary" style={{ marginTop: 4 }}>
                  Open
                </button>
              </span>
            </label>
            {lookupMsg && (
              <p className="notice bad small" role="alert">
                {lookupMsg.text}
              </p>
            )}
          </form>
        </section>
      </div>

      <section className="sheet">
        {!selected ? <p className="muted">Choose a request in the list or on the plan to see what is happening.</p> : <Detail r={selected} latency={latency[selected.id]} />}
      </section>
    </div>
  );
}

function Detail({ r, latency }) {
  const assignee = r.assigneeId ? staffById(r.assigneeId) : null;
  return (
    <div className="stack-s">
      <div className="between">
        <h2>
          <span className="ref big">{r.ref}</span>
        </h2>
        <StatusBadge status={r.status} />
      </div>
      <UrgentLine r={r} />
      {(r.status === 'Reopened' || (r.status !== 'Closed' && !r.repair)) && <SafetyMessage hazard={r.urgent?.hazard} sent />}
      {latency != null && (
        <p className="live">
          This change was shown {(latency / 1000).toFixed(2)} s after it happened (limit: 10 s) <ReqTag ids="R08" />
        </p>
      )}
      <dl className="facts">
        <dt>Place</dt>
        <dd>
          {r.location}, {buildingName(r.buildingId)}
        </dd>
        <dt>Type</dt>
        <dd className="cat">
          <Icon name={categoryIcon(r.category)} size={20} /> {r.category}
        </dd>
        <dt>Problem</dt>
        <dd>{r.description}</dd>
        <dt>Priority</dt>
        <dd>
          <PriorityBadge priority={r.priority} />
        </dd>
        <dt>Who is on it</dt>
        <dd>{assignee ? assignee.name : 'Nobody yet'}</dd>
        <dt>Visit</dt>
        <dd>{r.scheduledAt ? fmtDateTime(r.scheduledAt) : 'Not planned yet'}</dd>
      </dl>
      {r.photo && <img className="thumb" src={r.photo} alt="Your photo" />}

      {r.repair && (
        <div className="notice ok">
          <strong>Repair record</strong>
          <p>{r.repair.what}</p>
          <p className="small muted">
            Done by {r.repair.byName}. Time taken: {fmtMinutes(r.repair.minutes)}.
          </p>
        </div>
      )}

      {r.status === 'Awaiting confirmation' && (
        <div className="notice act">
          <strong>
            Is the problem fixed? <ReqTag ids={['R11', 'R12']} />
          </strong>
          <p>Please look at the repair and tell us.</p>
          <div className="row">
            <button className="act" onClick={() => confirmRepair(r.id, true)}>
              Mark as fixed
            </button>
            <button className="secondary" onClick={() => confirmRepair(r.id, false)}>
              Not fixed
            </button>
          </div>
        </div>
      )}
      {r.status === 'Closed' && (
        <p className="notice ok">
          You marked this as fixed. The request is closed. <ReqTag ids="R12" />
        </p>
      )}
      {r.status === 'Reopened' && (
        <p className="notice bad">
          You marked this as not fixed. The request stays open and we will come back. <ReqTag ids="R12" />
        </p>
      )}

      <h3>What happened so far</h3>
      <ol className="timeline">
        {[...r.history].reverse().map((h, i) => (
          <li key={i}>
            <div className="small muted">{fmtDateTime(h.at)}</div>
            <div>
              <StatusBadge status={h.status} /> {h.text}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
