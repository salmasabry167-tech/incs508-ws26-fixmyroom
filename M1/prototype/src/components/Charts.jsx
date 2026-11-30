import { useEffect, useRef, useState } from 'react';
import { useCountUp } from '../motion.js';
import { fmtMinutes } from '../util.js';

// Big log figure that counts from its previous value (0 on first view).
export function Figure({ value, label, format, children }) {
  const shown = useCountUp(value);
  const text = value == null ? format(null) : format(shown);
  return (
    <div className="figure">
      <div className={`num ${value == null ? 'words' : ''}`} aria-hidden="true">
        {text}
      </div>
      <div className="what">
        <span className="visually-hidden">{format(value)} </span>
        {label} {children}
      </div>
    </div>
  );
}
export const asCount = (v) => String(Math.round(v ?? 0));
export const asMinutes = (v) => (v == null ? 'No repairs yet' : fmtMinutes(Math.round(v)));

// true one frame after mount, so bars can transition from zero ("draw in")
function useArmed() {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setArmed(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return armed;
}

// Horizontal paired bars: e.g. received vs completed per caretaker. Bars glide when data changes.
export function BarPairs({ rows, keys, labels, title }) {
  const armed = useArmed();
  const max = Math.max(1, ...rows.flatMap((r) => keys.map((k) => r[k])));
  const rowH = 44;
  const labelW = 210;
  const W = 640;
  const H = rows.length * rowH + 28;
  return (
    <figure className="chart">
      <figcaption className="chart-title">{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={`${title}. ${rows.map((r) => `${r.name}: ${keys.map((k, i) => `${labels[i]} ${r[k]}`).join(', ')}`).join('; ')}`}>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <line key={t} x1={labelW + t * (W - labelW - 40)} x2={labelW + t * (W - labelW - 40)} y1="0" y2={H - 24} className="chart-grid" />
        ))}
        {rows.map((r, i) => (
          <g key={r.name} transform={`translate(0 ${i * rowH})`}>
            <text x={labelW - 10} y="26" textAnchor="end" className="chart-label">
              {r.name.length > 26 ? r.name.slice(0, 25) + '…' : r.name}
            </text>
            {keys.map((k, j) => {
              const track = W - labelW - 40;
              const frac = r[k] / max;
              return (
                <g key={k}>
                  <rect x={labelW} y={8 + j * 16} height="13" width={track} className={`bar b-${j}`} style={{ transform: `scaleX(${armed ? frac : 0})`, transitionDelay: `${i * 50}ms` }} />
                  <text x={labelW + 6} y={19 + j * 16} className="chart-value moving" style={{ transform: `translateX(${armed ? frac * track : 0}px)`, transitionDelay: `${i * 50}ms` }}>
                    {r[k]}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <ul className="chart-key">
        {labels.map((l, j) => (
          <li key={l}>
            <span className={`key-sw b-${j}`} /> {l}
          </li>
        ))}
      </ul>
    </figure>
  );
}

// Line of requests received per day (or week). The line draws in whenever the report changes.
export function Trend({ points, title, unit }) {
  const pathRef = useRef(null);
  const W = 640;
  const H = 200;
  const pad = { l: 36, r: 12, t: 16, b: 28 };
  const max = Math.max(1, ...points.map((p) => p.v));
  const x = (i) => pad.l + (points.length <= 1 ? 0 : (i / (points.length - 1)) * (W - pad.l - pad.r));
  const y = (v) => H - pad.b - (v / max) * (H - pad.t - pad.b);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
  const sig = points.map((p) => p.v).join(',') + points.length;

  useEffect(() => {
    const el = pathRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const len = el.getTotalLength();
    el.animate([{ strokeDasharray: `${len}`, strokeDashoffset: len }, { strokeDasharray: `${len}`, strokeDashoffset: 0 }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' });
  }, [sig]);

  const ticks = [...new Set([0, Math.ceil(max / 2), max])];
  return (
    <figure className="chart">
      <figcaption className="chart-title">{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={`${title}: ${points.map((p) => `${p.label} ${p.v}`).join(', ')}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="chart-grid" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="chart-value">
              {t}
            </text>
          </g>
        ))}
        <path ref={pathRef} d={d} className="trend" />
        {points.map((p, i) =>
          p.v > 0 ? <circle key={i} cx={x(i)} cy={y(p.v)} r="4" className="trend-dot" /> : null,
        )}
        {points.map((p, i) =>
          i === 0 || i === points.length - 1 || i === Math.floor((points.length - 1) / 2) ? (
            <text key={`l${i}`} x={x(i)} y={H - 8} textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'} className="chart-value">
              {p.label}
            </text>
          ) : null,
        )}
      </svg>
      <p className="small muted">Running total, one point per {unit}.</p>
    </figure>
  );
}
