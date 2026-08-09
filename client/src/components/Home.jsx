import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Home({ navigate, showToast, apiStatus }) {
  const [upcoming, setUpcoming] = useState({ loading: true, data: [], error: null });
  const [plans, setPlans] = useState({ loading: true, data: [], error: null });

  useEffect(() => {
    setUpcoming(s => ({ ...s, loading: true }));
    api.getSessions({ from: new Date().toISOString().slice(0, 19).replace('T', ' ') }).then(data => {
      setUpcoming({ loading: false, data, error: null });
    }).catch(err => setUpcoming({ loading: false, data: [], error: err }));

    api.getPlans().then(p => setPlans({ loading: false, data: p, error: null })).catch(err => setPlans({ loading: false, data: [], error: err }));
  }, []);

  return (
    <div className="home">
      <section className="hero">
        <h1 className="title">Book classes. Stay consistent. Feel great.</h1>
        <p className="tagline">{""}A minimal demo for quick scheduling, membership preview and bookings.</p>
        <div className="cta-row">
          <button onClick={() => navigate('/classes')} className="btn primary">Browse Classes</button>
          <button onClick={() => navigate('/register')} className="btn">Get Started</button>
        </div>
        <div className="api-status">API: {apiStatus}</div>
      </section>

      <section>
        <h2>Next Sessions</h2>
        {upcoming.loading ? <div className="muted">Loading sessions…</div> : upcoming.error ? <div className="error">Unable to fetch sessions</div> : (
          <ul className="session-list">
            {upcoming.data.slice(0, 6).map(s => (
              <li key={s.id} className="session-item">
                <div className="session-main">
                  <div className="chip">{s.class_type.name}</div>
                  <div className="session-meta">
                    <strong>{new Date(s.start_time).toLocaleString()}</strong>
                    <div className="small">{s.trainer ? s.trainer.name : 'TBA'} • {s.location}</div>
                  </div>
                </div>
                <div className="session-actions">
                  <div className={`spots ${s.spots_left === 0 ? 'full' : ''}`}>{s.spots_left} left</div>
                  <button className="link" onClick={() => navigate(`/classes/${s.id}`)}>View</button>
                </div>
              </li>
            ))}
            {upcoming.data.length === 0 && <li className="muted">No upcoming sessions.</li>}
          </ul>
        )}
      </section>

      <section>
        <h2>Membership Plans</h2>
        {plans.loading ? <div className="muted">Loading plans…</div> : plans.error ? <div className="error">Unable to fetch plans</div> : (
          <div className="plans-grid">
            {plans.data.map(p => (
              <div key={p.id} className="plan-card">
                <div className="plan-name">{p.name}</div>
                <div className="plan-price">${(p.price_cents/100).toFixed(2)} <span className="muted">{p.billing_cycle}</span></div>
                <div className="muted small">{p.benefits}</div>
                <div className="plan-actions">
                  <button className="btn" onClick={() => showToast('Subscribe flow not implemented in demo')}>Subscribe</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
