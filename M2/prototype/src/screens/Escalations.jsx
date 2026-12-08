import { useStore, residentById, staffById } from '../store.js';
import { buildingName, hazardById, isOpen } from '../config.js';
import ReqTag from '../components/ReqTag.jsx';
import Icon, { categoryIcon } from '../components/Icon.jsx';
import Empty from '../components/Empty.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { UrgentLine } from '../components/Urgent.jsx';
import { AlarmPanel, StageTrack, HazardSign, NewFlag, useRedRoom } from '../components/Alarm.jsx';

// F6 - housing management receives urgent requests that were not reviewed in time (R19)
export default function Escalations() {
  const { data } = useStore();
  useRedRoom(true);
  const list = data.requests.filter((r) => r.urgent?.escalatedAt && isOpen(r)).sort((a, b) => !!a.urgent.review - !!b.urgent.review || b.urgent.escalatedAt - a.urgent.escalatedAt);
  const waiting = list.filter((r) => !r.urgent.review).length;
  return (
    <div className="stack redroom" data-coach="escalations">
      <header className="board-head">
        <div>
          <h1 className="display">Escalations</h1>
          <NewFlag />
          <p className="hero-line">
            {waiting === 0 ? 'No urgent request is waiting for a review.' : `${waiting} urgent ${waiting === 1 ? 'request was' : 'requests were'} not reviewed in time.`} <ReqTag ids="R19" />
          </p>
        </div>
      </header>
      {list.length > 0 && <AlarmPanel requests={list} />}
      {list.length === 0 && (
        <div className="sheet">
          <Empty kind="building" title="Nothing was escalated" text="If the head caretaker does not review an urgent request, even after a reminder, it appears here." />
        </div>
      )}
      <div className="alarms">
        {list.map((r) => (
          <article key={r.id} className="running one" data-req={r.ref} tabIndex={-1} aria-label={`Escalated request ${r.ref}`}>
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
            <StageTrack r={r} />
            <dl className="facts">
              <dt>Reported by</dt>
              <dd>
                {residentById(r.residentId)?.name}
              </dd>
              <dt>Who is on it</dt>
              <dd>{r.assigneeId ? staffById(r.assigneeId)?.name : 'Nobody yet'}</dd>
            </dl>
            <UrgentLine r={r} />
          </article>
        ))}
      </div>
    </div>
  );
}
