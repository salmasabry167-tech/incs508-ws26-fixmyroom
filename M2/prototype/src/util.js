export const fmtDateTime = (t) =>
  t ? new Date(t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '-';
export const fmtDate = (t) => (t ? new Date(t).toLocaleDateString('en-GB', { dateStyle: 'medium' }) : '-');
export const toInputDate = (t) => new Date(t).toISOString().slice(0, 10);
export const fmtMinutes = (m) => {
  if (m == null || Number.isNaN(m)) return '-';
  const h = Math.floor(m / 60);
  const mm = Math.round(m % 60);
  return h ? `${h} h ${mm} min` : `${mm} min`;
};
export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || '');
