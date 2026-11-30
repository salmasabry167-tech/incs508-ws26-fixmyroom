// Motion helpers. Durations and easings mirror the CSS tokens in styles.css.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export const DUR = { quick: 140, base: 240, slow: 420, scene: 560 };
export const EASE = {
  out: 'cubic-bezier(.22,1,.36,1)',
  in: 'cubic-bezier(.55,0,1,.45)',
  snap: 'cubic-bezier(.34,1.56,.64,1)',
  swing: 'cubic-bezier(.45,0,.55,1)',
};

export function reducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

const pageRect = (el) => {
  const r = el.getBoundingClientRect();
  return { left: r.left + window.scrollX, top: r.top + window.scrollY };
};

// FLIP: children marked data-flip="<id>" glide from their old to their new position
// whenever `deps` change (reorder by priority/status, moving between hooks).
// Returns { setFrom(id, viewportRect, kind) } to override the start point (used for drag and drop).
export function useFlip(ref, deps) {
  const prev = useRef(new Map());
  const overrides = useRef(new Map());
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = [...root.querySelectorAll('[data-flip]')];
    const next = new Map();
    els.forEach((el) => next.set(el.dataset.flip, pageRect(el)));
    if (!reducedMotion()) {
      els.forEach((el) => {
        const id = el.dataset.flip;
        const o = overrides.current.get(id);
        const a = o ? o.rect : prev.current.get(id);
        const b = next.get(id);
        if (!a) return;
        const dx = a.left - b.left;
        const dy = a.top - b.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && !o) return;
        if (o && o.kind === 'snap') {
          el.animate(
            [
              { transform: `translate(${dx}px, ${dy}px) rotate(${o.rotate ?? 0}deg)` },
              { transform: 'translate(0, 0) rotate(-4deg)', offset: 0.55 },
              { transform: 'rotate(2deg)', offset: 0.78 },
              { transform: 'none' },
            ],
            { duration: 620, easing: EASE.out },
          );
        } else {
          el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: DUR.slow, easing: EASE.out });
        }
      });
    }
    overrides.current.clear();
    prev.current = next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return {
    setFrom(id, viewportRect, kind = 'snap', rotate = 0) {
      overrides.current.set(id, { rect: { left: viewportRect.left + window.scrollX, top: viewportRect.top + window.scrollY }, kind, rotate });
    },
  };
}

// Number that counts from its previous value to the new one (from 0 on first view).
export function useCountUp(value, duration = 700) {
  const [shown, setShown] = useState(reducedMotion() || value == null ? value : 0);
  const from = useRef(reducedMotion() ? value : 0);
  useEffect(() => {
    if (value == null || reducedMotion()) {
      setShown(value);
      from.current = value;
      return undefined;
    }
    const start = performance.now();
    const a = Number(from.current) || 0;
    let raf;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / duration);
      const e = 1 - Math.pow(1 - k, 3);
      setShown(a + (value - a) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      from.current = value;
    };
  }, [value, duration]);
  return shown;
}
