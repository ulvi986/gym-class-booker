import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Classes({ navigate, showToast }) {
  const [filters, setFilters] = useState({ class_type_id: '', trainer_id: '' });
  const [sessions, setSessions] = useState({ loading: true, data: [], error: null });
  const [trainers, setTrainers] = useState([]);

  useEffect(() => {
    load();
    api.getTrainers().then(t => setTrainers(t)).catch(() => setTrainers([]));
  }, []);

  function load(opts) {
    setSessions(s => ({ ...s, loading: true }));
    api.getSessions(opts || {}).then(data => setSessions({ loading: false, data, error: null })).catch(err => setSessions({ loading: false, data: [], error: err }));
  }

  function applyFilters(e) {
    e.preventDefault();
    const q = {};
    if (filters.class_type_id) q.class_type_id = filters.class_type_id;
    if (filters.trainer_id) q.trainer_id = filters.trainer_id;
    load(q);
  }

  return (
    <div>
      <h2>Classes & Schedule</h2>
      <form className="filters" onSubmit={applyFilters}>
        <input placeholder="From (YYYY-MM-DD)" className="input" name="from" onChange={(e)=>setFilters(f=>({ ...f, from: e.target.value }))} />
        <select value={filters.trainer_id} onChange={e=>setFilters(f=>({...f, trainer_id: e.target.value}))}>
          <option value="">All trainers</option>
          {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <button className="btn" type="submit">Apply</button>
      </form>

      {sessions.loading ? <div className="muted">Loading sessions…</div> : sessions.error ? <div className="error">Unable to fetch sessions</div> : (
        <ul className="session-list">
          {sessions.data.map(s => (
            <li key={s.id} className="session-item">
              <div>
                <div className="chip">{s.class_type.name}</div>
                <div className="session-meta">
                  <div><strong>{new Date(s.start_time).toLocaleString()}</strong></div>
                  <div className="small">{s.trainer ? s.trainer.name : 'TBA'} • {s.location}</div>
                </div>
              </div>
              <div className="session-actions">
                <div className={`spots ${s.spots_left === 0 ? 'full' : ''}`}>{s.spots_left} left</div>
                <button className="btn small" onClick={() => navigate(`/classes/${s.id}`)}>Details</button>
              </div>
            </li>
          ))}
          {sessions.data.length === 0 && <li className="muted">No sessions found for selected filters.</li>}
        </ul>
      )}
    </div>
  );
}
