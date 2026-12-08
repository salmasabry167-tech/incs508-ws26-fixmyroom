import { REQUIREMENTS, FEATURES } from '../requirements.js';
import { setSession } from '../store.js';

// Traceability page: active Itr2 requirements -> feature, type, description, demo screen.
export default function Requirements() {
  return (
    <section className="sheet stack-s">
      <h2>Requirements traceability</h2>
      <p className="intro">Numbers follow M2/SRS.md: REQ-1 to REQ-12 are R01 to R12, and REQ-16 to REQ-20 are R16 to R20. Feature F5 (REQ-13 to REQ-15) was removed in this version. Select "Open screen" to jump to the right role and screen. The small plates in the app show the same requirements.</p>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>SRS</th>
              <th>Feature</th>
              <th>Type</th>
              <th>Description</th>
              <th>Demonstrated by</th>
            </tr>
          </thead>
          <tbody>
            {REQUIREMENTS.map((r) => (
              <tr key={r.id}>
                <td>
                  <span className="plate">{r.id}</span>
                </td>
                <td>{r.srs}</td>
                <td>
                  {r.feature} - {FEATURES[r.feature]}
                </td>
                <td>{r.type}</td>
                <td>{r.text}</td>
                <td>
                  <div className="small">{r.screen}</div>
                  <button className="secondary" onClick={() => setSession({ role: r.role, userId: r.userId, view: r.view })}>
                    Open screen
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
