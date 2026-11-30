import { useEffect, useState } from 'react';
import { reducedMotion } from '../motion.js';

// First-load moment (once per browser session): the building draws itself, then the app settles.
// About 1.3 s, skippable with the button or any key. Skipped entirely for reduced motion.
function shouldShow() {
  try {
    if (reducedMotion() || sessionStorage.getItem('fixmyroom.intro') === 'seen') return false;
    sessionStorage.setItem('fixmyroom.intro', 'seen');
    return true;
  } catch {
    return false;
  }
}

export default function Intro() {
  const [phase, setPhase] = useState(() => (shouldShow() ? 'draw' : 'done'));
  useEffect(() => {
    if (phase === 'done') return undefined;
    const t1 = setTimeout(() => setPhase('leave'), 1000);
    const t2 = setTimeout(() => setPhase('done'), 1300);
    const skip = () => setPhase('done');
    window.addEventListener('keydown', skip, { once: true });
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('keydown', skip);
    };
  }, [phase === 'done']); // eslint-disable-line react-hooks/exhaustive-deps

  if (phase === 'done') return null;
  return (
    <div className={`first-load ${phase}`} aria-hidden="true">
      <svg viewBox="0 0 320 240" className="intro-svg">
        <path pathLength="1" d="M20 210 H300" />
        <path pathLength="1" d="M50 210 V60 H270 V210" />
        <path pathLength="1" d="M40 60 H280 M200 60 V40 H240 V60" />
        <path pathLength="1" d="M70 80 h24 v26 h-24 z M110 80 h24 v26 h-24 z M150 80 h24 v26 h-24 z M190 80 h60 v26 h-60 z" />
        <path pathLength="1" d="M70 125 h24 v26 h-24 z M110 125 h24 v26 h-24 z M190 125 h60 v26 h-60 z" />
        <path pathLength="1" d="M146 170 h32 v40 h-32 z" />
        <rect x="150" y="125" width="24" height="26" className="intro-lamp" />
      </svg>
      <p className="intro-name">FixMyRoom</p>
      <button className="intro-skip" onClick={() => setPhase('done')} tabIndex={-1}>
        Skip
      </button>
    </div>
  );
}
