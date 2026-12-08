// Tiny external store: data in localStorage (shared across tabs), session in sessionStorage (per tab).
// No backend: everything is simulated in the browser.
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { isOpen, buildingName, hazardById, severityById, REVIEW_MINUTES, ESCALATE_MINUTES } from './config.js';
import { isEmail } from './util.js';

const DATA_KEY = 'fixmyroom.m2.data.v1';
const SESSION_KEY = 'fixmyroom.m2.session.v1';
const H = 3600e3;
const D = 24 * H;

export const STAFF = [
  { id: 'h1', name: 'Dariusz Nowak', type: 'head', email: 'd.nowak@campusliving.example' },
  { id: 'c1', name: 'Jonas Weber', type: 'caretaker', email: 'j.weber@campusliving.example' },
  { id: 'c2', name: 'Elif Kaya', type: 'caretaker', email: 'e.kaya@campusliving.example' },
  { id: 'c3', name: 'Piotr Wozniak', type: 'caretaker', email: 'p.wozniak@campusliving.example' },
  { id: 'k1', name: 'Berlin Sanitaer GmbH (plumbing)', type: 'contractor', email: 'service@sanitaer.example' },
  { id: 'k2', name: 'Volt Elektro (electrical)', type: 'contractor', email: 'jobs@volt-elektro.example' },
  { id: 'm1', name: 'Sabine Kraus', type: 'management', email: 's.kraus@campusliving.example' },
];
export const staffById = (id) => STAFF.find((s) => s.id === id);
export const assignees = () => STAFF.filter((s) => s.type === 'caretaker' || s.type === 'contractor');

function seedData() {
  const now = Date.now();
  const residents = [
    { id: 'r1', name: 'Amira Hassan', email: 'amira.hassan@student.example', buildingId: 'b1', room: 'Room 204' },
    { id: 'r2', name: 'Lukas Becker', email: 'lukas.becker@student.example', buildingId: 'b1', room: 'Room 105' },
    { id: 'r3', name: 'Mei Tanaka', email: 'mei.tanaka@student.example', buildingId: 'b2', room: 'Room 305' },
    { id: 'r4', name: 'Carlos Ruiz', email: 'carlos.ruiz@student.example', buildingId: 'b3', room: 'Room 101' },
    { id: 'r5', name: 'Nadia Petrova', email: 'nadia.petrova@student.example', buildingId: 'b2', room: 'Room 205' },
    // First-time resident: no email on file yet (R01/R02 demo)
    { id: 'r6', name: 'New resident (first time)', email: '', buildingId: 'b3', room: 'Room 203' },
  ];
  let n = 0;
  const mk = (o) => {
    n += 1;
    const created = now - o.ageDays * D;
    const history = [{ at: created, status: 'New', text: 'Request submitted' }];
    const r = {
      id: `q${n}`,
      ref: `FMR-2026-${String(1000 + n)}`,
      residentId: o.res,
      buildingId: o.b,
      floor: o.floor,
      location: o.loc,
      category: o.cat,
      description: o.desc,
      photo: null,
      priority: o.prio ?? null,
      assigneeId: o.as ?? null,
      scheduledAt: null,
      status: 'New',
      createdAt: created,
      statusChangedAt: created,
      history,
      repair: null,
      confirmation: null,
      closedAt: null,
      urgent: o.urgent ?? null, // F6: { flaggedAt, hazard, review, remindedAt, escalatedAt }
    };
    const step = (status, text, ageDays) => {
      const at = now - ageDays * D;
      r.status = status;
      r.statusChangedAt = at;
      history.push({ at, status, text });
    };
    if (o.as) step('Assigned', `Assigned to ${staffById(o.as).name}`, Math.max(o.ageDays - 0.2, o.ageDays * 0.5));
    if (o.sched) {
      r.scheduledAt = now + o.sched * D;
      step('Scheduled', `Scheduled for ${new Date(r.scheduledAt).toLocaleString('en-GB')}`, o.ageDays - 0.4);
    }
    if (o.repair) {
      r.repair = { what: o.repair.what, minutes: o.repair.min, byName: staffById(o.as).name, doneAt: now - o.repair.ago * D };
      step('Awaiting confirmation', 'Repair recorded, waiting for resident confirmation', o.repair.ago);
    }
    if (o.closed) {
      r.confirmation = { fixed: true, at: now - o.closed * D };
      r.closedAt = now - o.closed * D;
      step('Closed', 'Resident confirmed the repair - request closed', o.closed);
    }
    return r;
  };
  const requests = [
    mk({ res: 'r1', b: 'b1', floor: 2, loc: 'Room 204', cat: 'Plumbing', desc: 'Kitchenette tap drips constantly.', ageDays: 3, prio: 'Normal' }),
    mk({ res: 'r2', b: 'b1', floor: 0, loc: 'Laundry room', cat: 'Appliance', desc: 'Washing machine 2 does not drain.', ageDays: 2, prio: 'High', as: 'c1', sched: 1 }),
    mk({ res: 'r3', b: 'b2', floor: 3, loc: 'Room 305', cat: 'Electrical', desc: 'Ceiling light flickers and buzzes.', ageDays: 1, prio: 'Urgent', as: 'k2' }),
    mk({ res: 'r4', b: 'b3', floor: 1, loc: 'Room 101', cat: 'Windows / doors', desc: 'Window handle came off.', ageDays: 6, prio: 'Low', as: 'c2', repair: { what: 'Replaced window handle and tightened hinges', min: 35, ago: 0.5 } }),
    mk({ res: 'r5', b: 'b2', floor: 2, loc: 'Room 205', cat: 'Heating', desc: 'Radiator stays cold.', ageDays: 12, prio: 'High', as: 'c3', repair: { what: 'Bled radiator and replaced thermostat valve', min: 70, ago: 8 }, closed: 7 }),
    mk({ res: 'r1', b: 'b1', floor: 2, loc: 'Room 204', cat: 'Furniture', desc: 'Desk drawer is jammed.', ageDays: 20, prio: 'Low', as: 'c1', repair: { what: 'Realigned drawer rails', min: 20, ago: 17 }, closed: 16 }),
    mk({ res: 'r2', b: 'b1', floor: -1, loc: 'Basement plant room', cat: 'Heating', desc: 'Boiler pressure gauge is in the red zone.', ageDays: 15, prio: 'Urgent', as: 'k1', repair: { what: 'Refilled expansion vessel and reset pressure', min: 120, ago: 14 }, closed: 13 }),
    mk({ res: 'r3', b: 'b2', floor: 1, loc: 'Shared kitchen', cat: 'Appliance', desc: 'Oven does not heat up.', ageDays: 28, prio: 'Normal', as: 'c3', repair: { what: 'Replaced heating element', min: 90, ago: 25 }, closed: 24 }),
    mk({ res: 'r4', b: 'b3', floor: 3, loc: 'Common room', cat: 'Electrical', desc: 'Two sockets have no power.', ageDays: 40, prio: 'Normal', as: 'k2', repair: { what: 'Replaced tripped fuse and faulty socket', min: 80, ago: 37 }, closed: 36 }),
    mk({ res: 'r5', b: 'b2', floor: 0, loc: 'Laundry room', cat: 'Plumbing', desc: 'Water on the floor under the dryer.', ageDays: 0.3 }),
    mk({ res: 'r2', b: 'b1', floor: 1, loc: 'Shared kitchen', cat: 'Plumbing', desc: 'Sink is blocked.', ageDays: 4, prio: 'High', as: 'k1', repair: { what: 'Cleared siphon', min: 45, ago: 1 } }),
    // F6 samples: waiting for review, response target running, escalated
    mk({ res: 'r5', b: 'b2', floor: 2, loc: 'Shared kitchen', cat: 'Appliance', desc: 'Fridge stopped working, all the food is getting warm.', ageDays: 60e3 / D, urgent: { flaggedAt: now - 60e3, hazard: null, review: null, remindedAt: null, escalatedAt: null } }),
    mk({ res: 'r2', b: 'b1', floor: 1, loc: 'Room 105', cat: 'Plumbing', desc: 'Water runs down the wall behind the wardrobe.', ageDays: H / D, prio: 'Urgent', as: 'c1', urgent: { flaggedAt: now - H, hazard: null, review: { at: now - H + 120e3, severity: 'Serious' }, remindedAt: null, escalatedAt: null } }),
    mk({ res: 'r4', b: 'b3', floor: 3, loc: 'Common room', cat: 'Windows / doors', desc: 'Large window is cracked and loose in its frame.', ageDays: (14 * 60e3) / D, urgent: { flaggedAt: now - 14 * 60e3, hazard: null, review: null, remindedAt: now - 9 * 60e3, escalatedAt: now - 4 * 60e3 } }),
  ];
  return { residents, requests, emails: [], settings: { emailFail: false }, counter: requests.length };
}

// ---------------------------------------------------------------- state
let data = load();
let session = loadSession();
const listeners = new Set();
let version = 0;

function load() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  const d = seedData();
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(d));
  } catch {
    /* ignore */
  }
  return d;
}
function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return { role: 'resident', userId: 'r1', view: 'report' };
}
function emit() {
  version += 1;
  listeners.forEach((l) => l());
}
function saveData() {
  data = { ...data };
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
  } catch {
    toast('Browser storage is full. Remove the photo or reset the demo data.', 'error');
  }
  emit();
}
// Changes made in another tab (e.g. caretaker tab) arrive here -> resident tab updates live (R08).
window.addEventListener('storage', (e) => {
  if (e.key === DATA_KEY && e.newValue) {
    data = JSON.parse(e.newValue);
    emit();
  }
});

function subscribe(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}
const snapshot = () => version;

export function useStore() {
  useSyncExternalStore(subscribe, snapshot);
  return { data, session };
}

// Each role lives on a floor of the house; changing role travels like a lift.
export const ROLE_FLOOR = { management: 3, resident: 2, head: 0, caretaker: -1, contractor: -1 };
const reduceMotion = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};
function applySession(patch) {
  session = { ...session, ...patch };
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* ignore */
  }
  emit();
}
export function setSession(patch) {
  const nextRole = patch.role ?? session.role;
  const nextView = patch.view ?? session.view;
  const moves = nextRole !== session.role || nextView !== session.view || (patch.userId && patch.userId !== session.userId);
  const from = ROLE_FLOOR[session.role] ?? 0;
  const to = ROLE_FLOOR[nextRole] ?? 0;
  document.documentElement.dataset.dir = to > from ? 'up' : to < from ? 'down' : 'along';
  if (moves && document.startViewTransition && !reduceMotion()) {
    document.startViewTransition(() => flushSync(() => applySession(patch)));
  } else {
    applySession(patch);
  }
}

// ---------------------------------------------------------------- toasts
// Which action caused a toast or an email; shown as "From: ..." so the demo audience sees the cause.
let src = 'FixMyRoom';
const from = (name) => {
  src = name;
};
const toastListeners = new Set();
export function toast(message, type = 'info', source = src) {
  toastListeners.forEach((l) => l({ id: Math.random(), message, type, source }));
}
export function onToast(l) {
  toastListeners.add(l);
  return () => toastListeners.delete(l);
}

// ---------------------------------------------------------------- email simulation
export function sendEmail(to, subject, body) {
  const ok = !data.settings.emailFail;
  data.emails = [{ id: Math.random(), at: Date.now(), to, subject, body, source: src, status: ok ? 'sent' : 'failed' }, ...data.emails].slice(0, 100);
  return ok;
}
export const clearEmails = () => {
  data.emails = [];
  saveData();
};
export function setSetting(key, value) {
  data.settings = { ...data.settings, [key]: value };
  saveData();
}
export function resetData() {
  from('Demo tools');
  data = seedData();
  saveData();
  toast('Demo data is back to the sample data.', 'info');
}

// ---------------------------------------------------------------- lookups
export const residentById = (id) => data.residents.find((r) => r.id === id);
export const requestById = (id) => data.requests.find((r) => r.id === id);

// R09: the ONLY way the resident UI reads requests - filtered by owner.
export function requestsForResident(residentId) {
  return data.requests.filter((r) => r.residentId === residentId).sort((a, b) => b.createdAt - a.createdAt);
}
export function lookupByRef(ref, residentId) {
  const r = data.requests.find((x) => x.ref.toLowerCase() === ref.trim().toLowerCase());
  if (!r) return { error: 'No request has this reference number. Check the number and try again.' };
  if (r.residentId !== residentId) return { error: 'You cannot open this request. It belongs to another resident.' };
  return { request: r };
}

// ---------------------------------------------------------------- F1: reporting (R01-R03)
export function validateReport(f, resident) {
  const errors = {};
  if (!resident.email && !isEmail(f.email)) errors.email = 'Enter a valid email address, for example name@student.example.';
  if (!f.buildingId) errors.buildingId = 'Choose a building.';
  if (f.floor === '' || f.floor == null) errors.floor = 'Choose a floor.';
  if (!f.location) errors.location = 'Choose a room or shared area.';
  if (!f.category) errors.category = 'Choose a type of problem.';
  if (!f.description || f.description.trim().length < 10) errors.description = 'Write at least 10 characters: what is broken and since when.';
  return errors;
}
export function findDuplicates(f) {
  return data.requests.filter(
    (r) => isOpen(r) && r.buildingId === f.buildingId && String(r.floor) === String(f.floor) && r.location === f.location,
  );
}
export function createRequest(f, resident) {
  data.counter += 1;
  const now = Date.now();
  if (!resident.email) {
    data.residents = data.residents.map((r) => (r.id === resident.id ? { ...r, email: f.email.trim() } : r));
  }
  const email = resident.email || f.email.trim();
  const req = {
    id: `q${data.counter}`,
    ref: `FMR-2026-${1000 + data.counter}`,
    residentId: resident.id,
    buildingId: f.buildingId,
    floor: Number(f.floor),
    location: f.location,
    category: f.category,
    description: f.description.trim(),
    photo: f.photo || null,
    priority: null,
    assigneeId: null,
    scheduledAt: null,
    status: 'New',
    createdAt: now,
    statusChangedAt: now,
    history: [{ at: now, status: 'New', text: 'Request submitted' }],
    repair: null,
    confirmation: null,
    closedAt: null,
    urgent: f.urgent ? { flaggedAt: now, hazard: f.hazard || null, review: null, remindedAt: null, escalatedAt: null } : null, // R16
  };
  data.requests = [req, ...data.requests];
  from('Report form');
  const emailOk = sendEmail(
    email,
    `FixMyRoom: request ${req.ref} received`,
    `Hello ${resident.name}, we received your report for ${f.location} (${buildingName(f.buildingId)}). Reference number: ${req.ref}.`,
  );
  if (req.urgent) announceUrgent(req, resident.name, email);
  saveData();
  return { request: req, emailOk };
}

// ---------------------------------------------------------------- status helpers
function changeStatus(req, status, text) {
  const now = Date.now();
  req.status = status;
  req.statusChangedAt = now;
  req.history = [...req.history, { at: now, status, text }];
  const res = residentById(req.residentId);
  if (res?.email) sendEmail(res.email, `FixMyRoom: ${req.ref} is now "${status}"`, text);
}
function mutate(id, fn) {
  data.requests = data.requests.map((r) => {
    if (r.id !== id) return r;
    const c = { ...r };
    fn(c);
    return c;
  });
  saveData();
}

// ---------------------------------------------------------------- F2: assign / schedule / prioritize (R04-R06)
export function setPriority(id, priority) {
  from('Key board: priority');
  mutate(id, (r) => {
    r.priority = priority || null;
    r.history = [...r.history, { at: Date.now(), status: r.status, text: `Priority set to ${priority || 'none'}` }];
  });
  toast(`Priority saved: ${priority || 'none'}`, 'success');
}
export function assignRequest(id, assigneeId) {
  from('Key board: assign');
  const a = staffById(assigneeId);
  mutate(id, (r) => {
    r.assigneeId = assigneeId || null;
    if (a) {
      if (r.status === 'New') changeStatus(r, 'Assigned', `Assigned to ${a.name}`);
      else r.history = [...r.history, { at: Date.now(), status: r.status, text: `Reassigned to ${a.name}` }];
      const due = respondBy(r);
      sendEmail(a.email, `FixMyRoom: ${r.urgent ? 'URGENT job' : 'new job'} ${r.ref}`, `You were assigned request ${r.ref}: ${r.description}${due ? ` Severity: ${r.urgent.review.severity}. Respond by ${new Date(due).toLocaleString('en-GB')}.` : ''}`);
    }
  });
  if (a) toast(`Assigned to ${a.name}`, 'success');
}
export function scheduleRequest(id, whenIso) {
  from('Key board: visit');
  if (!whenIso) return toast('Visit not saved. Choose a date and time first.', 'error');
  const t = new Date(whenIso).getTime();
  mutate(id, (r) => {
    r.scheduledAt = t;
    if (['New', 'Assigned', 'Scheduled', 'Reopened'].includes(r.status))
      changeStatus(r, 'Scheduled', `Repair scheduled for ${new Date(t).toLocaleString('en-GB')}`);
  });
  toast('Visit saved', 'success');
}

// ---------------------------------------------------------------- F4: closing (R10-R12)
export function recordRepair(id, { what, minutes, byName }) {
  from('Caretaker: repair record');
  mutate(id, (r) => {
    r.repair = { what: what.trim(), minutes: Number(minutes), byName: byName.trim(), doneAt: Date.now() };
    changeStatus(r, 'Awaiting confirmation', `Repair recorded by ${byName.trim()}: ${what.trim()}. Please confirm whether it is fixed.`);
  });
  toast('Repair saved. The resident is asked to confirm.', 'success');
}
export function confirmRepair(id, fixed) {
  from('Resident: repair check');
  mutate(id, (r) => {
    r.confirmation = { fixed, at: Date.now() };
    if (fixed) {
      r.closedAt = Date.now();
      changeStatus(r, 'Closed', 'Resident confirmed the repair - request closed');
    } else {
      r.closedAt = null;
      changeStatus(r, 'Reopened', 'Resident reported the problem is NOT fixed - request stays open');
    }
  });
  toast(fixed ? 'Marked as fixed. The request is closed.' : 'Marked as not fixed. The request stays open.', fixed ? 'success' : 'info');
}

// ---------------------------------------------------------------- F6: emergency and urgent maintenance (R16-R20)
const MIN = 60e3;
const head = () => STAFF.find((x) => x.type === 'head');
const management = () => STAFF.find((x) => x.type === 'management');
const place = (r) => `${r.location}, ${buildingName(r.buildingId)}`;

// R16: the head caretaker hears about an urgent request. R20: a hazard alerts staff and warns the resident.
function announceUrgent(r, residentName, residentEmail) {
  from('Report form: urgent');
  r.history = [...r.history, { at: Date.now(), status: r.status, text: 'Flagged as urgent by the resident' }];
  sendEmail(head().email, `FixMyRoom: URGENT ${r.ref} needs your review`, `${residentName} flagged ${place(r)} as urgent: ${r.description} Please review it within ${REVIEW_MINUTES} minutes.`);
  const h = hazardById(r.urgent.hazard);
  if (!h) return;
  from('Report form: safety hazard');
  r.history = [...r.history, { at: Date.now(), status: r.status, text: `Safety hazard reported: ${h.label}. Staff were alerted.` }];
  STAFF.filter((x) => x.type === 'head' || x.type === 'caretaker').forEach((x) => sendEmail(x.email, `FixMyRoom: SAFETY ALERT ${r.ref}`, `${h.label} at ${place(r)}. ${r.description}`));
  if (residentEmail) sendEmail(residentEmail, `FixMyRoom: keep yourself safe (${r.ref})`, `${h.label}. ${h.steps.join(' ')} Our staff have been alerted.`);
}

// R18: time by which staff should respond, from the severity (null until it is reviewed)
export function respondBy(r) {
  const sev = severityById(r.urgent?.review?.severity);
  return sev ? r.urgent.flaggedAt + sev.hours * H : null;
}

// R17: the head caretaker confirms severity and priority
export function reviewUrgent(id, { severity, priority }) {
  from('Urgent desk: review');
  mutate(id, (r) => {
    const now = Date.now();
    r.urgent = { ...r.urgent, review: { at: now, severity } };
    r.priority = priority;
    const due = new Date(respondBy(r)).toLocaleString('en-GB');
    r.history = [...r.history, { at: now, status: r.status, text: `Head caretaker confirmed: severity ${severity}, priority ${priority}. Respond by ${due}.` }];
    const res = residentById(r.residentId);
    if (res?.email) sendEmail(res.email, `FixMyRoom: your urgent request ${r.ref} was reviewed`, `Severity: ${severity}. Priority: ${priority}. We aim to respond by ${due}.`);
    const a = r.assigneeId && staffById(r.assigneeId);
    if (a) sendEmail(a.email, `FixMyRoom: URGENT job ${r.ref}`, `Severity: ${severity}. Priority: ${priority}. Respond by ${due}.`);
    if (r.urgent.escalatedAt) sendEmail(management().email, `FixMyRoom: escalated request ${r.ref} is now reviewed`, `Severity: ${severity}. Respond by ${due}.`);
  });
  toast(`Confirmed: ${severity}, priority ${priority}`, 'success');
}

// R19: reminder after REVIEW_MINUTES, escalation ESCALATE_MINUTES after the reminder
const reviewDue = (r, now) => {
  const u = r.urgent;
  if (!u || u.review || !isOpen(r)) return null;
  if (!u.remindedAt) return now - u.flaggedAt >= REVIEW_MINUTES * MIN ? 'remind' : null;
  if (!u.escalatedAt) return now - u.remindedAt >= ESCALATE_MINUTES * MIN ? 'escalate' : null;
  return null;
};
export function checkUrgentTimers() {
  const now = Date.now();
  if (!data.requests.some((r) => reviewDue(r, now))) return;
  // another tab may have handled it already: use the newest saved data
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) data = JSON.parse(raw);
  } catch {
    /* ignore */
  }
  from('Urgent timer');
  const done = [];
  data.requests = data.requests.map((r) => {
    const what = reviewDue(r, now);
    if (!what) return r;
    if (what === 'remind') {
      sendEmail(head().email, `FixMyRoom: REMINDER, review ${r.ref}`, `The urgent request for ${place(r)} has waited ${REVIEW_MINUTES} minutes. Without a review it goes to housing management.`);
      done.push(`Reminder sent: ${r.ref} is not reviewed yet`);
      return { ...r, urgent: { ...r.urgent, remindedAt: now }, history: [...r.history, { at: now, status: r.status, text: 'Reminder sent to the head caretaker' }] };
    }
    sendEmail(management().email, `FixMyRoom: ESCALATED ${r.ref}`, `The urgent request for ${place(r)} was not reviewed, even after a reminder: ${r.description}`);
    done.push(`Escalated to housing management: ${r.ref}`);
    return { ...r, urgent: { ...r.urgent, escalatedAt: now }, history: [...r.history, { at: now, status: r.status, text: 'Not reviewed in time. Escalated to housing management' }] };
  });
  saveData();
  done.forEach((t) => toast(t, 'error'));
}

// Demo only: pretend 5 minutes have passed for urgent requests that wait for a review.
export function skipReviewTime() {
  data.requests = data.requests.map((r) => {
    const u = r.urgent;
    if (!u || u.review || u.escalatedAt) return r;
    return { ...r, urgent: { ...u, flaggedAt: u.flaggedAt - 5 * MIN, remindedAt: u.remindedAt && u.remindedAt - 5 * MIN } };
  });
  saveData();
  checkUrgentTimers();
}
