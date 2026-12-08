import { useEffect, useRef, useState } from 'react';
import { useStore, assignees, residentById, setPriority, assignRequest, scheduleRequest } from '../store.js';
import { PRIORITIES, STATUSES, buildingName } from '../config.js';
import { fmtDateTime } from '../util.js';
import { useFlip } from '../motion.js';
import ReqTag from '../components/ReqTag.jsx';
import Icon, { categoryIcon } from '../components/Icon.jsx';
import Empty from '../components/Empty.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { UrgentLine } from '../components/Urgent.jsx';

const PRIO_ORDER = { Urgent: 0, High: 1, Normal: 2, Low: 3 };

function toLocalInput(t) {
  if (!t) return '';
  const d = new Date(t);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

// One job = one key tag (R04 assign, R05 schedule, R06 prioritize)
function KeyTag({ r, carrying, onHandlePointerDown, onHandleKeyDown }) {
  const [when, setWhen] = useState(toLocalInput(r.scheduledAt));
  const res = residentById(r.residentId);
  const all = assignees();
  const p = r.priority ? r.priority.toLowerCase() : 'none';
  const swing = r.priority === 'Urgent' && !r.assigneeId;
  return (
    <article className={`key p-${p} ${r.urgent && r.status !== 'Closed' ? 'flagged' : ''} ${swing ? 'swing' : ''} ${carrying ? 'carried' : ''}`} data-flip={r.id} data-key-id={r.id}>
      <button
        type="button"
        className="key-handle"
        aria-label={`Move key ${r.ref}. Press Space to pick it up, arrow keys to choose a hook, Enter to hang it.`}
        aria-pressed={carrying || undefined}
        onPointerDown={(e) => onHandlePointerDown(e, r)}
        onKeyDown={(e) => onHandleKeyDown(e, r)}
      >
        <span className="ref">{r.ref}</span>
        <span className="grip" aria-hidden="true">
          <Icon name="grip" size={18} />
        </span>
      </button>
      <div className="between">
        <span className="key-cat">
          <Icon name={categoryIcon(r.category)} size={18} /> {r.category}
        </span>
        <StatusBadge status={r.status} />
      </div>
      <UrgentLine r={r} />
      {swing && <p className="urgent-line">Urgent and nobody holds this key yet.</p>}
      <h4>
        {r.location}, {buildingName(r.buildingId)}
      </h4>
      <p>{r.description}</p>
      <p className="small muted">
        Reported by {res?.name} on {fmtDateTime(r.createdAt)}
      </p>
      <div className="key-controls">
        <label>
          Priority <ReqTag ids="R06" />
          <select value={r.priority ?? ''} onChange={(e) => setPriority(r.id, e.target.value)}>
            <option value="">No priority yet</option>
            {PRIORITIES.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Assign to <ReqTag ids="R04" />
          <select value={r.assigneeId ?? ''} onChange={(e) => assignRequest(r.id, e.target.value)}>
            <option value="">Nobody yet</option>
            <optgroup label="Caretakers">
              {all
                .filter((a) => a.type === 'caretaker')
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="External contractors">
              {all
                .filter((a) => a.type === 'contractor')
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </optgroup>
          </select>
        </label>
        <div className="row">
          <label>
            Visit date and time <ReqTag ids="R05" />
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          </label>
          <button className="secondary" onClick={() => scheduleRequest(r.id, when)}>
            Save visit
          </button>
        </div>
        {r.scheduledAt && <p className="small">Visit planned: {fmtDateTime(r.scheduledAt)}</p>}
      </div>
    </article>
  );
}

// F2 - Assigning and scheduling work: the caretaker's key board.
export default function AssignSchedule() {
  const { data } = useStore();
  const [status, setStatus] = useState('open');
  const [carry, setCarry] = useState(null); // keyboard move: { id, idx }
  const [over, setOver] = useState(null); // hook id under a dragged key
  const [say, setSay] = useState('');
  const boardRef = useRef(null);
  const flip = useFlip(boardRef, [data, status]);
  const refocus = useRef(null);
  // keep keyboard focus on a key after it moved to another hook (the tag re-mounts)
  useEffect(() => {
    if (!refocus.current) return;
    document.querySelector(`[data-key-id="${refocus.current}"] .key-handle`)?.focus();
    refocus.current = null;
  });

  const list = data.requests
    .filter((r) => (status === 'open' ? r.status !== 'Closed' : status === 'all' ? true : r.status === status))
    .sort((a, b) => (PRIO_ORDER[a.priority] ?? 9) - (PRIO_ORDER[b.priority] ?? 9) || b.createdAt - a.createdAt);

  const hooks = [{ id: '', name: 'Needs a person', needs: true }, ...assignees().map((a) => ({ id: a.id, name: a.name, kind: a.type === 'contractor' ? 'External contractor' : 'Caretaker' }))];
  const hookName = (id) => hooks.find((h) => h.id === id)?.name;

  function hang(r, hookId, fromRect, rotate = 0) {
    if ((r.assigneeId ?? '') === hookId) return false;
    if (fromRect) flip.setFrom(r.id, fromRect, 'snap', rotate);
    assignRequest(r.id, hookId);
    setSay(hookId ? `${r.ref} now hangs on the hook of ${hookName(hookId)}.` : `${r.ref} is back on "Needs a person".`);
    return true;
  }

  // ----- pointer drag (mouse, pen, touch)
  function onHandlePointerDown(e, r) {
    if (e.button !== 0) return;
    const handle = e.currentTarget;
    const el = handle.closest('.key');
    const sx = e.clientX;
    const sy = e.clientY;
    let dragging = false;
    let target = null;
    let rot = 0;
    handle.setPointerCapture(e.pointerId);

    const findHook = (x, y) => {
      const stack = document.elementsFromPoint(x, y);
      for (const node of stack) {
        if (el.contains(node)) continue;
        const h = node.closest?.('[data-hook]');
        if (h) return h.dataset.hook;
      }
      return null;
    };
    const move = (ev) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      if (!dragging && Math.hypot(dx, dy) < 6) return;
      if (!dragging) {
        dragging = true;
        el.classList.add('lifted');
      }
      rot = Math.max(-8, Math.min(8, dx * 0.03));
      el.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg)`;
      target = findHook(ev.clientX, ev.clientY);
      setOver(target);
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      setOver(null);
      if (!dragging) return;
      const dropRect = el.getBoundingClientRect();
      el.classList.remove('lifted');
      el.style.transform = '';
      if (target === null || !hang(r, target, dropRect, rot)) {
        // fly back to where it hung
        const back = el.getBoundingClientRect();
        el.animate([{ transform: `translate(${dropRect.left - back.left}px, ${dropRect.top - back.top}px) rotate(${rot}deg)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      }
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }

  // ----- keyboard move (accessible alternative to dragging)
  function onHandleKeyDown(e, r) {
    const current = hooks.findIndex((h) => h.id === (r.assigneeId ?? ''));
    if (!carry || carry.id !== r.id) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setCarry({ id: r.id, idx: current });
        setSay(`Picked up ${r.ref}. Use left and right arrows to choose a hook. Enter hangs it, Escape cancels.`);
      }
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      const idx = (carry.idx + step + hooks.length) % hooks.length;
      setCarry({ id: r.id, idx });
      setSay(`Over ${hooks[idx].name}.`);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const el = e.currentTarget.closest('.key');
      const target = hooks[carry.idx].id;
      setCarry(null);
      refocus.current = r.id;
      if (!hang(r, target, el.getBoundingClientRect())) setSay(`${r.ref} stays on ${hooks[carry.idx].name}.`);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setCarry(null);
      setSay('Move cancelled.');
    }
  }

  const carryHook = carry ? hooks[carry.idx]?.id : null;

  return (
    <div className="stack">
      <section className="board-head">
        <div>
          <h1 className="display">Key board</h1>
          <p className="hero-line">
            {list.filter((r) => !r.assigneeId).length} {list.filter((r) => !r.assigneeId).length === 1 ? 'key needs' : 'keys need'} a person. Drag a key onto a hook, or use "Assign to" on the tag.
          </p>
        </div>
        <label className="inline-label">
          Show
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="open">Open requests</option>
            <option value="all">All requests</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </section>

      <p className="visually-hidden" aria-live="assertive">
        {say}
      </p>

      <div className="board" ref={boardRef} data-coach="board">
        {hooks.map((g) => {
          const keys = list.filter((r) => (r.assigneeId ?? '') === g.id);
          const isOver = over === g.id || carryHook === g.id;
          return (
            <section key={g.id || 'none'} className={`hook ${isOver ? 'over' : ''}`} data-hook={g.id} data-coach={g.needs ? 'needs-hook' : undefined} aria-label={`Hook: ${g.name}`}>
              <div className={`hook-head ${g.needs ? 'needs' : ''}`}>
                <span className="peg" aria-hidden="true" />
                <div>
                  <h3>{g.name}</h3>
                  <p className="small">
                    {g.kind ? `${g.kind}, ` : ''}
                    {keys.length} {keys.length === 1 ? 'key' : 'keys'}
                  </p>
                </div>
              </div>
              {keys.length === 0 && <Empty kind={g.needs ? 'allheld' : 'hook'} text={g.needs ? 'Every request has a person. New reports appear here.' : 'No keys on this hook. Drag one here to assign it.'} small />}
              {keys.map((r) => (
                <KeyTag key={r.id + r.statusChangedAt} r={r} carrying={carry?.id === r.id} onHandlePointerDown={onHandlePointerDown} onHandleKeyDown={onHandleKeyDown} />
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
