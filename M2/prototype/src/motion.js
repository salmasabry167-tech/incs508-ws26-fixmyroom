// Motion helpers. Durations and easings mirror the CSS tokens in styles.css.
import { useLayoutEffect, useRef } from 'react';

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
