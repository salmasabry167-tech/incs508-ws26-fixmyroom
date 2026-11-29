import { lazy, Suspense, useState } from 'react';
import { useStore, setSession, setSetting, resetData, STAFF, ROLE_FLOOR } from './store.js';
import Toasts from './components/Toasts.jsx';
import EmailLog from './components/EmailLog.jsx';
import Lift from './components/Lift.jsx';
import HeaderTools, { usePrefs } from './components/HeaderTools.jsx';
import DemoCoach from './components/DemoCoach.jsx';
import Intro from './components/Intro.jsx';
import Icon from './components/Icon.jsx';
import ReportProblem from './screens/ReportProblem.jsx';
import MyRequests from './screens/MyRequests.jsx';
import AssignSchedule from './screens/AssignSchedule.jsx';
import TaskList from './screens/TaskList.jsx';
import Requirements from './screens/Requirements.jsx';

// Reports (and the PDF / Excel code it loads) is only fetched when management opens it.
const Reports = lazy(() => import('./screens/Reports.jsx'));

const ROLES = [
  { id: 'resident', label: 'Resident', views: [['report', 'Report a problem'], ['myrequests', 'My requests']] },
  { id: 'head', label: 'Head caretaker', views: [['assign', 'Key board']] },
  { id: 'caretaker', label: 'Caretaker', views: [['tasks', 'My tasks']] },
  { id: 'contractor', label: 'External contractor', views: [['tasks', 'My jobs']] },
  { id: 'management', label: 'Management', views: [['reports', 'Building log']] },
];

// People selectable for each role (no real login in the prototype).
function usersFor(role, residents) {
  if (role === 'resident') return residents.map((r) => ({ id: r.id, name: r.name }));
  const type = role === 'head' ? 'head' : role;
  return STAFF.filter((s) => s.type === type).map((s) => ({ id: s.id, name: s.name }));
}

const hasViewTransitions = typeof document !== 'undefined' && !!document.startViewTransition;

export default function App() {
  const { data, session } = useStore();
  const prefs = usePrefs();
  const [demo, setDemo] = useState(false);
  const role = ROLES.find((r) => r.id === session.role) ?? ROLES[0];
  const users = usersFor(role.id, data.residents);
  const userId = users.some((u) => u.id === session.userId) ? session.userId : users[0].id;
  const view = session.view === 'requirements' || role.views.some(([v]) => v === session.view) ? session.view : role.views[0][0];

  function switchRole(id) {
    const r = ROLES.find((x) => x.id === id);
    setSession({ role: id, userId: usersFor(id, data.residents)[0].id, view: r.views[0][0] });
  }

  let screen;
  if (view === 'requirements') screen = <Requirements />;
  else if (role.id === 'resident' && view === 'report') screen = <ReportProblem key={userId} userId={userId} />;
  else if (role.id === 'resident') screen = <MyRequests userId={userId} />;
  else if (role.id === 'head') screen = <AssignSchedule />;
  else if (role.id === 'management') screen = <Reports />;
  else screen = <TaskList key={userId} userId={userId} />;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="wordmark">
            FixMyRoom
            <span>CampusLiving Berlin</span>
          </div>
          <Lift floor={ROLE_FLOOR[role.id]} />
        </div>
        <HeaderTools prefs={prefs}>
          <button type="button" className="demo-btn" onClick={() => setDemo(true)} aria-pressed={demo}>
            <Icon name="play" size={16} /> Guided demo
          </button>
        </HeaderTools>
        <div className="viewas">
          <label>
            Viewing as
            <select value={role.id} onChange={(e) => switchRole(e.target.value)}>
              {ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Person
            <select value={userId} onChange={(e) => setSession({ userId: e.target.value })}>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <nav className="tabs" aria-label="Screens">
        {role.views.map(([v, label]) => (
          <button key={v} className={view === v ? 'tab active' : 'tab'} aria-current={view === v ? 'page' : undefined} onClick={() => setSession({ view: v })}>
            {label}
          </button>
        ))}
        <button className={view === 'requirements' ? 'tab active' : 'tab'} aria-current={view === 'requirements' ? 'page' : undefined} onClick={() => setSession({ view: 'requirements' })}>
          Requirements (R01-R15)
        </button>
      </nav>

      {/* key: each screen mounts fresh; without View Transitions a CSS lift animation runs instead */}
      <main key={`${role.id}|${view}|${userId}`} className={hasViewTransitions ? '' : 'lift-enter'}>
        <Suspense fallback={<p className="muted">Opening the building log...</p>}>{screen}</Suspense>
      </main>

      <details className="demo">
        <summary>Demo tools</summary>
        <div className="demo-body">
          <label className="check">
            <input type="checkbox" checked={data.settings.emailFail} onChange={(e) => setSetting('emailFail', e.target.checked)} />
            Simulate email failure
          </label>
          <label className="check">
            <input type="checkbox" checked={data.settings.exportFail} onChange={(e) => setSetting('exportFail', e.target.checked)} />
            Simulate export failure
          </label>
          <button className="secondary" onClick={() => confirm('Reset all demo data?') && resetData()}>
            <Icon name="reset" size={18} /> Reset demo data
          </button>
        </div>
      </details>
      <EmailLog />
      <Toasts />
      {demo && <DemoCoach onClose={() => setDemo(false)} />}
      <Intro />
    </div>
  );
}
