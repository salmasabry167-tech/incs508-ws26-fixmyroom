import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

// Per-viewer display preferences (stored in this browser only; safe if storage is blocked).
function readPref(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
function writePref(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export function usePrefs() {
  const [theme, setTheme] = useState(() => readPref('fixmyroom.theme', 'light'));
  const [reqs, setReqs] = useState(() => readPref('fixmyroom.reqs', 'on'));
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writePref('fixmyroom.theme', theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.dataset.reqs = reqs;
    writePref('fixmyroom.reqs', reqs);
  }, [reqs]);
  return { theme, setTheme, reqs, setReqs };
}

function Switch({ on, onChange, icon, label, short, hint }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)} title={hint}>
      <Icon name={icon} size={18} />
      <span className="switch-label">
        <span className="long">{label}</span>
        <span className="short" aria-hidden="true">
          {short}
        </span>
      </span>
      <span className="switch-track" aria-hidden="true">
        <span className="switch-thumb" />
      </span>
    </button>
  );
}

export default function HeaderTools({ prefs, children }) {
  return (
    <div className="tools">
      <Switch on={prefs.theme === 'basement'} onChange={(v) => prefs.setTheme(v ? 'basement' : 'light')} icon="moon" label="Basement mode" short="Basement" hint="Dark, high contrast, larger text and buttons for dim rooms" />
      <Switch on={prefs.reqs === 'on'} onChange={(v) => prefs.setReqs(v ? 'on' : 'off')} icon="plate" label="Show requirements" short="R-plates" hint="Show or hide the requirement plates" />
      {children}
    </div>
  );
}
