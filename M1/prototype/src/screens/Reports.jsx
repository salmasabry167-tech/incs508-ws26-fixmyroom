import { useMemo, useState } from 'react';
import { useStore, staffById, toast } from '../store.js';
import { BUILDINGS, STATUSES, buildingName } from '../config.js';
import { fmtDate, fmtDateTime, fmtMinutes, toInputDate } from '../util.js';
import ReqTag from '../components/ReqTag.jsx';
import Empty from '../components/Empty.jsx';
import { Figure, asCount, asMinutes, BarPairs, Trend } from '../components/Charts.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';

const DAY = 24 * 3600e3;
const TYPES = [
  { id: 'overview', label: 'Overview' },
  { id: 'workload', label: 'Workload per caretaker / contractor' },
  { id: 'building', label: 'Requests per building' },
];

function periodRange(period, from, to) {
  const now = Date.now();
  if (period === 'weekly') return [now - 7 * DAY, now];
  if (period === 'monthly') return [now - 30 * DAY, now];
  return [new Date(from + 'T00:00:00').getTime(), new Date(to + 'T23:59:59').getTime()];
}

// Pure report computation: R14 numbers.
function buildReport(requests, { type, period, from, to, building, status }) {
  const [start, end] = periodRange(period, from, to);
  const rows = requests.filter(
    (r) =>
      r.createdAt >= start &&
      r.createdAt <= end &&
      (!building || r.buildingId === building) &&
      (!status || (status === 'open' ? r.status !== 'Closed' : r.status === status)),
  );
  const completed = rows.filter((r) => r.status === 'Closed');
  const repairs = completed.map((r) => r.repair?.minutes).filter((m) => m != null);
  const avg = repairs.length ? repairs.reduce((a, b) => a + b, 0) / repairs.length : null;
  const per = {};
  rows.forEach((r) => {
    const k = r.assigneeId ?? 'unassigned';
    per[k] ??= { received: 0, done: 0 };
    per[k].received += 1;
    if (r.status === 'Closed') per[k].done += 1;
  });
  const perBuilding = BUILDINGS.map((b) => ({
    name: b.name,
    total: rows.filter((r) => r.buildingId === b.id).length,
    open: rows.filter((r) => r.buildingId === b.id && r.status !== 'Closed').length,
  }));
  // received per day (per week for long periods) for the trend line
  const days = Math.max(1, Math.round((end - start) / DAY));
  const step = days > 45 ? 7 : 1;
  // running total of requests received, so the line reads as the log filling up
  const series = [];
  for (let t = start; t < end; t += step * DAY) {
    const until = Math.min(end, t + step * DAY);
    series.push({ label: new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), v: rows.filter((r) => r.createdAt < until).length });
  }
  return {
    type,
    start,
    series,
    unit: step === 7 ? 'week' : 'day',
    end,
    rows,
    received: rows.length,
    completed: completed.length,
    open: rows.length - completed.length,
    avg,
    per: Object.entries(per).map(([id, v]) => ({ name: id === 'unassigned' ? 'Unassigned' : staffById(id)?.name ?? id, kind: id === 'unassigned' ? '-' : staffById(id)?.type === 'contractor' ? 'External contractor' : 'Caretaker', ...v })),
    perBuilding,
  };
}

// Flat table used by both exports.
function exportRows(rep) {
  const head = [['FixMyRoom report', TYPES.find((t) => t.id === rep.type).label], ['Period', `${fmtDate(rep.start)} - ${fmtDate(rep.end)}`], ['Received', rep.received], ['Completed', rep.completed], ['Still open', rep.open], ['Average repair time', fmtMinutes(rep.avg)], []];
  const workload = [['Caretaker / contractor', 'Type', 'Requests received', 'Completed'], ...rep.per.map((p) => [p.name, p.kind, p.received, p.done])];
  const list = [[], ['Reference', 'Building', 'Location', 'Status', 'Created'], ...rep.rows.map((r) => [r.ref, buildingName(r.buildingId), r.location, r.status, fmtDateTime(r.createdAt)])];
  return [...head, ...workload, ...list];
}

// F5 - Management reports (R13, R14, R15)
export default function Reports() {
  const { data } = useStore();
  const today = toInputDate(Date.now());
  const [f, setF] = useState({ type: 'overview', period: 'monthly', from: toInputDate(Date.now() - 30 * DAY), to: today, building: '', status: '' });
  const [rep, setRep] = useState(null);
  const [error, setError] = useState(null);
  const [exportError, setExportError] = useState(null);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const dateErr = useMemo(() => (f.period === 'custom' && (!f.from || !f.to || f.from > f.to) ? 'The start date is after the end date. Choose a start date on or before the end date.' : null), [f]);

  function generate(e) {
    e.preventDefault();
    setExportError(null);
    if (dateErr) {
      setError(dateErr);
      return;
    }
    setError(null);
    setRep(buildReport(data.requests, f));
  }

  async function exportReport(kind) {
    setExportError(null);
    try {
      if (data.settings.exportFail) throw new Error('Simulated export failure');
      const rows = exportRows(rep);
      if (kind === 'pdf') {
        const { jsPDF } = await import('jspdf');
        const doc = new jsPDF();
        let y = 15;
        doc.setFontSize(14);
        doc.text('FixMyRoom - Maintenance report', 14, y);
        doc.setFontSize(9);
        rows.forEach((row) => {
          y += 6;
          if (y > 285) {
            doc.addPage();
            y = 15;
          }
          doc.text(String(row.join('   |   ')).slice(0, 130), 14, y);
        });
        doc.save('fixmyroom-report.pdf');
      } else {
        const XLSX = await import('xlsx');
        const ws = XLSX.utils.aoa_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Report');
        XLSX.writeFile(wb, 'fixmyroom-report.xlsx');
      }
      toast(`${kind === 'pdf' ? 'PDF' : 'Excel'} file downloaded.`, 'success', 'Building log: download');
    } catch (err) {
      // R15: tell the user, keep the report on screen.
      setExportError(`Reason: ${err.message}. Your report is still on screen. Try the download again.`);
      toast('Download failed. The report is still on screen.', 'error', 'Building log: download');
    }
  }

  return (
    <div className="stack">
    <header className="board-head">
      <div>
        <h1 className="display">Building log</h1>
        <p className="hero-line">How fast are problems fixed? Choose what to look at, then create the report.</p>
      </div>
    </header>
    <section className="sheet stack" data-coach="reports">
      <form onSubmit={generate} className="filters">
        <label>
          Report type <ReqTag ids="R13" />
          <select value={f.type} onChange={(e) => set('type', e.target.value)}>
            {TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Time period <ReqTag ids="R13" />
          <select value={f.period} onChange={(e) => set('period', e.target.value)}>
            <option value="weekly">Weekly (last 7 days)</option>
            <option value="monthly">Monthly (last 30 days)</option>
            <option value="custom">Custom range</option>
          </select>
        </label>
        {f.period === 'custom' && (
          <>
            <label>
              From
              <input type="date" value={f.from} onChange={(e) => set('from', e.target.value)} />
            </label>
            <label>
              To
              <input type="date" value={f.to} onChange={(e) => set('to', e.target.value)} />
            </label>
          </>
        )}
        <label>
          Building (optional) <ReqTag ids="R13" />
          <select value={f.building} onChange={(e) => set('building', e.target.value)}>
            <option value="">All buildings</option>
            {BUILDINGS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status (optional) <ReqTag ids="R13" />
          <select value={f.status} onChange={(e) => set('status', e.target.value)}>
            <option value="">Any status</option>
            <option value="open">All open</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button type="submit">Create report</button>
      </form>
      {error && <p className="notice bad" role="alert">{error}</p>}

      {!rep && !error && <Empty kind="log" title="The log is ready" text={'Choose a report type and a period, then select "Create report".'} />}

      {rep && rep.received === 0 && (
        <div className="notice act">
          <Empty kind="log" small title="No requests found" text="Nothing matches this period and these filters. Try a longer period or remove a filter." />
        </div>
      )}

      {rep && rep.received > 0 && (
        <>
          <div className="between">
            <h3>
              {TYPES.find((t) => t.id === rep.type).label}, {fmtDate(rep.start)} to {fmtDate(rep.end)}
            </h3>
            <div className="row">
              <span className="muted">
                <ReqTag ids="R15" />
              </span>
              <button className="secondary" onClick={() => exportReport('pdf')}>
                Download PDF
              </button>
              <button className="secondary" onClick={() => exportReport('xlsx')}>
                Download Excel
              </button>
            </div>
          </div>
          {exportError && (
            <div className="notice bad" role="alert">
              <Empty kind="printer" small title="The file was not created" text={exportError} />
            </div>
          )}

          <div className="figures">
            <Figure value={rep.received} label="Requests received" format={asCount} />
            <Figure value={rep.completed} label="Completed" format={asCount} />
            <Figure value={rep.open} label="Still open" format={asCount} />
            <Figure value={rep.avg} label="Average repair time" format={asMinutes}>
              <ReqTag ids="R14" />
            </Figure>
          </div>

          <div className="charts">
            {rep.type !== 'building' && <Trend points={rep.series} unit={rep.unit} title="Requests received, running total" />}
            {rep.type === 'building' ? (
              <BarPairs title="Requests per building" rows={rep.perBuilding.map((b) => ({ name: b.name, total: b.total, open: b.open }))} keys={['total', 'open']} labels={['Requests', 'Still open']} />
            ) : (
              <BarPairs title="Requests per caretaker / contractor" rows={rep.per} keys={['received', 'done']} labels={['Received', 'Completed']} />
            )}
          </div>

          {(rep.type === 'overview' || rep.type === 'workload') && (
            <>
              <h3>
                Requests per caretaker / contractor <ReqTag ids="R14" />
              </h3>
              <div className="tablewrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th className="num">Received</th>
                      <th className="num">Completed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rep.per.map((p) => (
                      <tr key={p.name}>
                        <td>{p.name}</td>
                        <td>{p.kind}</td>
                        <td className="num">{p.received}</td>
                        <td className="num">{p.done}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {rep.type === 'building' && (
            <>
              <h3>Requests per building</h3>
              <div className="tablewrap">
                <table>
                  <thead>
                    <tr>
                      <th>Building</th>
                      <th className="num">Requests</th>
                      <th className="num">Still open</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rep.perBuilding.map((b) => (
                      <tr key={b.name}>
                        <td>{b.name}</td>
                        <td className="num">{b.total}</td>
                        <td className="num">{b.open}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <h3>Requests in this report</h3>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Building / location</th>
                  <th>Status</th>
                  <th>Handled by</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {rep.rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.ref}</td>
                    <td>
                      {buildingName(r.buildingId)}, {r.location}
                    </td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td>{r.assigneeId ? staffById(r.assigneeId)?.name : '-'}</td>
                    <td>{fmtDateTime(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
    </div>
  );
}
