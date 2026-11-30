import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { setSession, resetData } from '../store.js';
import { reducedMotion } from '../motion.js';
import Icon from './Icon.jsx';

// Guided walkthrough of F1-F5 in the real app. Each step switches to the right role and screen,
// highlights the part to look at, and names the requirements shown there.
export const STEPS = [
  {
    f: 'F1', reqs: ['R01'], title: 'A first-time resident reports a problem',
    session: { role: 'resident', userId: 'r6', view: 'report' }, target: 'report-form',
    text: 'This resident has no email on file, so the form asks for one (R01). Tap a window on the building to fill in the place, then describe the problem.',
  },
  {
    f: 'F1', reqs: ['R02'], title: 'Mistakes and duplicates are caught',
    session: { role: 'resident', userId: 'r1', view: 'report' }, target: 'report-form',
    text: 'Press "Send report" with empty fields: each error says how to fix it. Then choose floor 2, Room 204, Plumbing: a warning shows the open request for that room. "Send report anyway" still works.',
  },
  {
    f: 'F1', reqs: ['R03'], title: 'Reference number and confirmation email',
    session: { role: 'resident', userId: 'r1', view: 'report' }, target: 'emaillog',
    text: 'After sending, the reference number prints like a ticket and the email appears in this log. To see an email failure, open "Demo tools" at the bottom and tick "Simulate email failure": the report is still kept.',
  },
  {
    f: 'F2', reqs: ['R04', 'R05', 'R06'], title: 'The head caretaker plans the work',
    session: { role: 'head', userId: 'h1', view: 'assign' }, target: 'needs-hook',
    text: 'Drag a key from "Needs a person" onto a caretaker or contractor hook to assign it (R04). On the tag, save a visit date and time (R05) and set the priority (R06). Keyboard: focus the key, Space, arrows, Enter.',
  },
  {
    f: 'F4', reqs: ['R10'], title: 'The caretaker records the repair',
    session: { role: 'caretaker', userId: 'c1', view: 'tasks' }, target: 'tasks',
    text: 'Write what was repaired, the minutes taken and the name, then "Save repair". Try "Basement mode" at the top: dark, bigger text and buttons for a phone in the plant room.',
  },
  {
    f: 'F3', reqs: ['R07', 'R08'], title: 'The resident sees the status',
    session: { role: 'resident', userId: 'r1', view: 'myrequests' }, target: 'facade',
    text: 'The window shows the state of the request; tap it for details (R07). For R08, open this app in a second tab, change the request there as head caretaker, and watch this window change within seconds.',
  },
  {
    f: 'F3', reqs: ['R09'], title: 'Only your own requests',
    session: { role: 'resident', userId: 'r1', view: 'myrequests' }, target: 'lookup',
    text: 'Type FMR-2026-1003 (it belongs to another resident) and press "Open": access is refused. Other people\'s rooms on the building never show their requests.',
  },
  {
    f: 'F4', reqs: ['R11', 'R12'], title: 'The resident confirms the repair',
    session: { role: 'resident', userId: 'r4', view: 'myrequests' }, target: 'my-requests',
    text: 'Open FMR-2026-1004. "Mark as fixed" closes it; "Not fixed" keeps it open and the window lamp stays on.',
  },
  {
    f: 'F5', reqs: ['R13', 'R14'], title: 'Management reads the building log',
    session: { role: 'management', userId: 'm1', view: 'reports' }, target: 'reports',
    text: 'Choose a report type, a period and optional filters, then "Create report" (R13). Received, completed, still open, average repair time and requests per person are shown (R14).',
  },
  {
    f: 'F5', reqs: ['R15'], title: 'Download the report',
    session: { role: 'management', userId: 'm1', view: 'reports' }, target: 'reports',
    text: 'After creating a report, use "Download PDF" or "Download Excel". With "Simulate export failure" ticked in Demo tools, an error explains what happened and the report stays on screen.',
  },
];

export default function DemoCoach({ onClose }) {
  const [i, setI] = useState(0);
  const [box, setBox] = useState(null);
  const panelRef = useRef(null);
  const step = STEPS[i];

  // go to the step's screen
  useEffect(() => {
    setSession(step.session);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  // follow the highlighted element while the step is open
  useLayoutEffect(() => {
    let raf;
    let scrolled = false;
    const track = () => {
      const el = document.querySelector(`[data-coach="${step.target}"]`);
      if (el) {
        if (!scrolled) {
          scrolled = true;
          if (step.target !== 'emaillog') el.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
        }
        const r = el.getBoundingClientRect();
        setBox((b) => (b && Math.abs(b.top - r.top) < 0.5 && Math.abs(b.left - r.left) < 0.5 && Math.abs(b.width - r.width) < 0.5 && Math.abs(b.height - r.height) < 0.5 ? b : { top: r.top, left: r.left, width: r.width, height: r.height }));
      } else setBox(null);
      raf = requestAnimationFrame(track);
    };
    raf = requestAnimationFrame(track);
    return () => cancelAnimationFrame(raf);
  }, [i, step.target]);

  useEffect(() => {
    panelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      {box && <div className="spotlight" aria-hidden="true" style={{ top: box.top - 8, left: box.left - 8, width: box.width + 16, height: box.height + 16 }} />}
      <section className="coach" role="dialog" aria-label="Guided demo" tabIndex={-1} ref={panelRef}>
        <div className="between">
          <p className="coach-count">
            Step {i + 1} of {STEPS.length}, feature {step.f}
          </p>
          <button className="icon-btn" onClick={onClose} aria-label="Close the guided demo">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="coach-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${(i + 1) / STEPS.length})` }} />
        </div>
        <h2 className="coach-title" aria-live="polite">
          {step.title}
        </h2>
        <p className="coach-reqs">
          Shows{' '}
          {step.reqs.map((r) => (
            <span key={r} className="plate">
              {r}
            </span>
          ))}
        </p>
        <p>{step.text}</p>
        <div className="row">
          <button className="secondary" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0}>
            Back
          </button>
          {i < STEPS.length - 1 ? (
            <button onClick={() => setI((x) => x + 1)}>Next step</button>
          ) : (
            <button onClick={onClose}>Finish demo</button>
          )}
          <button
            className="link"
            onClick={() => {
              if (confirm('Reset all demo data to the sample data?')) resetData();
            }}
          >
            Reset demo data
          </button>
        </div>
      </section>
    </>
  );
}
