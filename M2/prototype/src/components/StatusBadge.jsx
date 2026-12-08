// Status is always shown as shape + word, never by colour alone.
export function StateIcon({ status, size = 14 }) {
  const p = { width: size, height: size, viewBox: '0 0 14 14', 'aria-hidden': true, focusable: false };
  const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 2 };
  switch (status) {
    case 'New':
      return (
        <svg {...p}>
          <circle cx="7" cy="7" r="5" {...s} strokeDasharray="3 2" />
        </svg>
      );
    case 'Assigned':
    case 'Scheduled':
      return (
        <svg {...p}>
          <circle cx="7" cy="7" r="5" {...s} />
          <path d="M7 2a5 5 0 0 1 0 10z" fill="currentColor" />
        </svg>
      );
    case 'Awaiting confirmation':
      return (
        <svg {...p}>
          <path d="M7 1.5 13 12.5H1z" {...s} strokeLinejoin="round" />
          <path d="M7 5.5v3.2M7 10.2v.1" {...s} strokeLinecap="round" />
        </svg>
      );
    case 'Reopened':
      return (
        <svg {...p}>
          <path d="M3 3l8 8M11 3l-8 8" {...s} strokeLinecap="round" />
        </svg>
      );
    case 'Closed':
      return (
        <svg {...p}>
          <path d="M2.5 7.5 6 11l5.5-7" {...s} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

export const STATE_WORD = {
  New: 'Reported',
  Assigned: 'Assigned',
  Scheduled: 'Scheduled',
  'Awaiting confirmation': 'Check the repair',
  Reopened: 'Still broken',
  Closed: 'Fixed',
};

export function StatusBadge({ status }) {
  return (
    <span className={`state st-${status.replace(/\s+/g, '-').toLowerCase()}`}>
      <StateIcon status={status} />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  if (!priority) return <span className="prio muted">No priority yet</span>;
  return <span className={`prio p-${priority.toLowerCase()}`}>{priority}</span>;
}
