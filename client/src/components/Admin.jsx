import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Admin({ showToast }) {
  const [plans, setPlans] = useState({ loading: true, data: [], error: null });
  const [sessions, setSessions] = useState({ loading: true, data: [], error: null });

  useEffect(() => {
    api.getPlans().then(p => setPlans({ loading: false, data: p, error: null })).catch(err => setPlans({ loading: false, data: [], error: err }));
    api.getSessions().then(s => setSessions({ loading: false, data: s, error: null })).catch(err => setSessions({ loading: false, data: [], error: err }));
  }, []);

  function createSessionDemo() {
    showToast('Create session endpoint not implemented on demo server', 'info');
  }

  return (
    <div>
      <h2>Admin Dashboard (Minimal)</h2>
      <section>
        <h3>Stats</h3>
        <div className="muted small">Basic stats are not provided by demo API. You can inspect plans and sessions below.</div>
      </section>

      <section>
        <h3>Plans</h3>
        {plans.loading ? <div className="muted">Loading…</div> : plans.error ? <div className="error">Unable to load plans</div> : (
          <ul className="simple-list">
            {plans.data.map(p => <li key={p.id}>{p.name} — ${(p.price_cents/100).toFixed(2)} / {p.billing_cycle}</li>)}
          </ul>
        )}
      </section>

      <section>
        <h3>Sessions</h3>
        {sessions.loading ? <div className="muted">Loading…</div> : sessions.error ? <div className="error">Unable to load sessions</div> : (
          <div>
            <button className="btn" onClick={createSessionDemo}>Create Session</button>
            <ul className="session-list">
              {sessions.data.slice(0,20).map(s => (
                <li key={s.id} className="session-item">
                  <div>
                    <strong>{s.class_type.name}</strong>
                    <div className="small muted">{new Date(s.start_time).toLocaleString()}</div>
                  </div>
                  <div className="session-actions">
                    <div className={`spots ${s.spots_left === 0 ? 'full' : ''}`}>{s.spots_left} left</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
