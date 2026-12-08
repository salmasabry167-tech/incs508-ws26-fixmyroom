import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../motion.js';
import { fmtDateTime } from '../util.js';
import Icon from '../components/Icon.jsx';
import { BUILDINGS, CATEGORIES, floorLabel, locationsFor, buildingName } from '../config.js';
import { residentById, validateReport, findDuplicates, createRequest, requestsForResident, toast, setSession } from '../store.js';
import ReqTag from '../components/ReqTag.jsx';
import Empty from '../components/Empty.jsx';
import BuildingFacade from '../components/BuildingFacade.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { SafetyMessage } from '../components/Urgent.jsx';
import { UrgentChoice, HazardChoice, useRedRoom } from '../components/Alarm.jsx';

const empty = (res) => ({ email: '', buildingId: res.buildingId, floor: '', location: '', category: '', description: '', photo: null, urgent: false, hazard: '' });

// F1 - Reporting a problem (R01, R02, R03) + resident side of F6 (R16, R20)
export default function ReportProblem({ userId }) {
  const resident = residentById(userId);
  const [form, setForm] = useState(() => empty(resident));
  const [errors, setErrors] = useState({});
  const [dups, setDups] = useState([]);
  const [result, setResult] = useState(null);
  const [sent, setSent] = useState(null); // button shows the confirmation before the ticket prints
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useRedRoom(result ? !!result.request.urgent : form.urgent); // F6: the page turns alarm red
  const building = BUILDINGS.find((b) => b.id === form.buildingId);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v, ...(k === 'floor' ? { location: '' } : {}) }));
  const pick = (floor, location, buildingId) => setForm((f) => ({ ...f, buildingId, floor: String(floor), location }));

  function onPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return set('photo', null);
    if (file.size > 700 * 1024) {
      toast('This photo is too big (more than 700 KB). Choose a smaller photo.', 'error', 'Report form');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => set('photo', reader.result);
    reader.readAsDataURL(file);
  }

  function submit(e, force = false) {
    e?.preventDefault();
    const errs = validateReport(form, resident);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setDups([]);
      toast('Report not sent. Fix the marked fields and try again.', 'error', 'Report form');
      return;
    }
    if (!force) {
      const found = findDuplicates(form);
      if (found.length) {
        setDups(found);
        return; // warning shown; resident may continue
      }
    }
    const res = createRequest(form, resident);
    setDups([]);
    if (reducedMotion() || form.hazard) setResult(res); // a safety message must appear at once
    else {
      setSent(res);
      timer.current = setTimeout(() => {
        setSent(null);
        setResult(res);
      }, 650);
    }
    if (!res.emailOk) toast(`Report sent: ${res.request.ref}. The confirmation email did not go out.`, 'error', 'Report form');
    else toast(`Report sent: ${res.request.ref}`, 'success', 'Report form');
  }

  const mine = requestsForResident(userId);

  if (result) {
    const { request, emailOk } = result;
    return (
      <div className="two">
        <section className="sheet stack-s" aria-live="polite">
          <h2>
            Report sent <ReqTag ids={['R03']} />
          </h2>
          <SafetyMessage hazard={request.urgent?.hazard} sent />
          {request.urgent && !request.urgent.hazard && (
            <p className="notice act">
              You flagged this as urgent. The head caretaker was told to review it now. <ReqTag ids="R16" />
            </p>
          )}
          <div className="printer">
            <div className="printer-slot" aria-hidden="true" />
            <div className="ticket-clip">
              <div className={`ticket ${request.urgent ? 'urgent' : ''}`}>
                {request.urgent && <span className="stamp">Urgent</span>}
                <span className="ticket-label">Your reference number</span>
                <span className="ticket-no">{request.ref}</span>
                <span className="ticket-meta">
                  {request.location}, {buildingName(request.buildingId)}
                  <br />
                  {fmtDateTime(request.createdAt)}
                </span>
                <StatusBadge status={request.status} />
              </div>
            </div>
          </div>
          {emailOk ? (
            <p>We sent a confirmation email with this number. You can also read it in the Email log.</p>
          ) : (
            <div className="notice bad" role="alert">
              <Empty kind="mail" small />
              <strong>Your report was sent, but the confirmation email did not go out.</strong>
              <p>Write down your reference number: {request.ref}. You can follow your request under "My requests".</p>
            </div>
          )}
          <div className="row">
            <button onClick={() => setSession({ view: 'myrequests' })}>Follow this request</button>
            <button
              className="secondary"
              onClick={() => {
                setResult(null);
                setForm(empty(residentById(userId)));
              }}
            >
              Report another problem
            </button>
          </div>
        </section>
        <BuildingFacade buildingId={request.buildingId} requests={requestsForResident(userId)} residentRoom={resident.room} residentBuildingId={resident.buildingId} mode="track" litIds={[request.id]} onOpen={() => setSession({ view: 'myrequests' })} />
      </div>
    );
  }

  const err = (k) => errors[k] && <div className="field-error">{errors[k]}</div>;

  return (
    <div className="two">
      <section className="sheet stack-s" data-coach="report-form">
        <h2>
          Report a problem <ReqTag ids={['R01', 'R02']} />
        </h2>
        <p className="intro">Tell us what is broken and where. You can also tap the place on the plan. Fields with * are required.</p>
        <p className="notice danger small" role="note">
          <strong>Danger?</strong> If you smell gas, see fire, flooding or bare wires, leave the area and call 112. Do not repair it yourself.
        </p>
        <form onSubmit={submit} noValidate className="form">
          {!resident.email && (
            <label>
              Your email * <ReqTag ids="R01" />
              <span className="hint">We send your reference number to this address. Needed once.</span>
              <input type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="name@student.example" className={errors.email ? 'invalid' : ''} />
              {err('email')}
            </label>
          )}
          <div className="fields">
            <label>
              Building * <ReqTag ids="R01" />
              <select value={form.buildingId} onChange={(e) => set('buildingId', e.target.value)} className={errors.buildingId ? 'invalid' : ''}>
                <option value="">Choose a building</option>
                {BUILDINGS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              {err('buildingId')}
            </label>
            <label>
              Floor * <ReqTag ids="R01" />
              <select value={form.floor} onChange={(e) => set('floor', e.target.value)} className={errors.floor ? 'invalid' : ''}>
                <option value="">Choose a floor</option>
                {(building?.floors ?? [-1, 0, 1, 2, 3]).map((f) => (
                  <option key={f} value={f}>
                    {floorLabel(f)}
                  </option>
                ))}
              </select>
              {err('floor')}
            </label>
            <label>
              Room or shared area * <ReqTag ids="R01" />
              <select value={form.location} onChange={(e) => set('location', e.target.value)} disabled={form.floor === ''} className={errors.location ? 'invalid' : ''}>
                <option value="">{form.floor === '' ? 'Choose a floor first' : 'Choose a place'}</option>
                {form.floor !== '' &&
                  locationsFor(form.floor).map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
              </select>
              {err('location')}
            </label>
            <label>
              Type of problem *
              <select value={form.category} onChange={(e) => set('category', e.target.value)} className={errors.category ? 'invalid' : ''}>
                <option value="">Choose a type</option>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {err('category')}
            </label>
          </div>
          <label>
            What is wrong? * <ReqTag ids="R01" />
            <span className="hint">Say what is broken and since when.</span>
            <textarea rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} className={errors.description ? 'invalid' : ''} />
            {err('description')}
          </label>
          <UrgentChoice urgent={form.urgent} onChange={(v) => setForm((f) => ({ ...f, urgent: v, hazard: '' }))} />
          {form.urgent && <HazardChoice hazard={form.hazard} onChange={(v) => set('hazard', v)} />}
          <SafetyMessage hazard={form.hazard} />
          <label>
            Photo (optional) <ReqTag ids="R01" />
            <input type="file" accept="image/*" onChange={onPhoto} />
          </label>
          {form.photo && <img className="thumb" src={form.photo} alt="Your photo" />}

          {dups.length > 0 && (
            <div className="notice act slide-in" role="alert">
              <strong>
                This may already be reported <ReqTag ids="R02" />
              </strong>
              <p>
                {dups.length === 1 ? 'There is already an open request' : 'There are already open requests'} for {form.location} in {buildingName(form.buildingId)}:
              </p>
              <ul className="stack-s">
                {dups.map((d) => (
                  <li key={d.id} className="match">
                    <span className="ref">{d.ref}</span> {d.category}: {d.description} <StatusBadge status={d.status} />
                  </li>
                ))}
              </ul>
              <div className="row">
                <button type="button" onClick={() => submit(null, true)}>
                  Send report anyway
                </button>
                <button type="button" className="secondary" onClick={() => setDups([])}>
                  Change my report
                </button>
              </div>
            </div>
          )}

          {dups.length === 0 && (
            <div className="row">
              <button type="submit" className={sent ? 'sent' : ''} disabled={!!sent} aria-live="polite">
                {sent ? (
                  <>
                    <Icon name="check" size={20} /> Report sent
                  </>
                ) : (
                  form.urgent ? 'Send urgent report' : 'Send report'
                )}
              </button>
            </div>
          )}
        </form>
      </section>
      <BuildingFacade buildingId={form.buildingId || resident.buildingId} requests={mine} residentRoom={resident.room} residentBuildingId={resident.buildingId} mode="pick" picked={form.location ? { floor: form.floor, location: form.location, buildingId: form.buildingId } : null} onPick={pick} />
    </div>
  );
}
