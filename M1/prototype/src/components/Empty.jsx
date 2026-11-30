// Small line illustrations for empty and error states. Same stroke style as the icons.
const ART = {
  hook: (
    <>
      <rect x="10" y="8" width="100" height="10" rx="5" className="fill-ink" />
      <path d="M60 18v14a8 8 0 1 1-8 8" />
      <path d="M30 66h60" className="faint" />
    </>
  ),
  allheld: (
    <>
      <rect x="10" y="8" width="100" height="10" rx="5" className="fill-ink" />
      <path d="M44 18v8M76 18v8" />
      <path d="M36 26h16v30a8 8 0 0 1-16 0zM68 26h16v30a8 8 0 0 1-16 0z" />
      <path d="m52 70 6 6 12-12" className="accent" />
    </>
  ),
  building: (
    <>
      <path d="M20 74V16h80v58M10 74h100" />
      <path d="M32 26h12v12H32zM54 26h12v12H54zM76 26h12v12H76zM32 48h12v12H32zM76 48h12v12H76z" className="faint" />
      <path d="M54 48h12v26H54z" />
    </>
  ),
  log: (
    <>
      <path d="M24 10h66a6 6 0 0 1 6 6v58H30a6 6 0 0 1-6-6z" />
      <path d="M24 68a6 6 0 0 1 6-6h66" />
      <path d="M38 26h40M38 36h40M38 46h24" className="faint" />
      <circle cx="84" cy="52" r="10" />
      <path d="m91 59 9 9" />
    </>
  ),
  printer: (
    <>
      <path d="M30 34V12h60v22" />
      <rect x="18" y="34" width="84" height="28" rx="3" />
      <path d="M32 54h56v22H32z" />
      <path d="m48 62 24 8M72 62l-24 8" className="danger" />
    </>
  ),
  mail: (
    <>
      <rect x="22" y="18" width="76" height="48" rx="3" />
      <path d="m24 20 36 28 36-28" />
      <path d="m84 60 12 12M96 60 84 72" className="danger" />
    </>
  ),
};

export default function Empty({ kind = 'building', title, text, children, small }) {
  return (
    <div className={`empty ${small ? 'small' : ''}`}>
      <svg viewBox="0 0 120 84" width={small ? 96 : 140} height={small ? 68 : 98} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {ART[kind] ?? ART.building}
      </svg>
      <div>
        {title && <p className="empty-title">{title}</p>}
        {text && <p className="small">{text}</p>}
        {children}
      </div>
    </div>
  );
}
