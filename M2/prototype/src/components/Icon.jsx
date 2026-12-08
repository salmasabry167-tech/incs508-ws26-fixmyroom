// FixMyRoom icon set: 24px grid, 2px stroke, round caps, drawn as plain SVG paths.
const P = {
  tools: (
    <>
      <path d="M14.5 3.5a4.5 4.5 0 0 0-4 6.4L3.5 16.9a1.9 1.9 0 0 0 2.7 2.7l7-7a4.5 4.5 0 0 0 6.4-4l-2.7 2.7-2.4-.6-.6-2.4 2.7-2.7a4.5 4.5 0 0 0-.1-.1z" />
    </>
  ),
  pipe: (
    <>
      <path d="M3 7h9a4 4 0 0 1 4 4v10" />
      <path d="M3 11h9v10" />
      <path d="M2 5.5v7M10 19h8" />
      <path d="M20 4.5c0 1.2-1 2.3-1 2.3s-1-1.1-1-2.3a1 1 0 0 1 2 0z" />
    </>
  ),
  bolt: <path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12z" />,
  key: (
    <>
      <circle cx="7.5" cy="15.5" r="4.5" />
      <path d="m10.7 12.3 9.3-9.3M16 7l3 3M13.5 9.5l2 2" />
    </>
  ),
  window: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="1" />
      <path d="M12 3v18M4 10h16" />
    </>
  ),
  laundry: (
    <>
      <rect x="4" y="2.5" width="16" height="19" rx="1.5" />
      <circle cx="12" cy="13.5" r="4.5" />
      <path d="M7 6h3M16 6h.01" />
    </>
  ),
  kitchen: (
    <>
      <path d="M4 10h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" />
      <path d="M2 10h2M20 10h2M9 6.5c0-1 1-1.5 1-2.5M13 6.5c0-1 1-1.5 1-2.5" />
    </>
  ),
  heating: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="1.5" />
      <path d="M7.5 6v13M12 6v13M16.5 6v13M5 21v-2M19 21v-2" />
    </>
  ),
  furniture: (
    <>
      <path d="M6 3v9h12V3M5 12h14v3H5zM7 15v6M17 15v6" />
    </>
  ),
  other: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12h.01M12 12h.01M16 12h.01" />
    </>
  ),
  grip: <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" />,
  hazard: (
    <>
      <path d="M12 3 22 20.5H2z" />
      <path d="M12 10v5M12 17.8v.1" />
    </>
  ),
  bell: (
    <>
      <path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z" />
      <path d="M10.5 21.5h3M12 3v2" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="m3.5 6 8.5 7 8.5-7" />
    </>
  ),
  lift: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="1" />
      <path d="m9 9 3-3 3 3M9 15l3 3 3-3" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  plate: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
      <path d="M6 10h6M6 14h9" />
    </>
  ),
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
  reset: (
    <>
      <path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" />
      <path d="M4 3.5v5h5" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m4.5 12.5 5 5 10-11" />,
};

export function categoryIcon(category) {
  return (
    {
      Plumbing: 'pipe',
      Electrical: 'bolt',
      Heating: 'heating',
      Furniture: 'furniture',
      Appliance: 'laundry',
      'Windows / doors': 'window',
      Other: 'tools',
    }[category] ?? 'tools'
  );
}

export default function Icon({ name, size = 20, title }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : true} role={title ? 'img' : undefined} focusable="false">
      {title && <title>{title}</title>}
      {P[name] ?? P.other}
    </svg>
  );
}
