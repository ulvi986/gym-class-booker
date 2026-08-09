import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Trainers({ navigate, showToast }) {
  const [list, setList] = useState({ loading: true, data: [], error: null });
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.getTrainers().then(data => setList({ loading: false, data, error: null })).catch(err => setList({ loading: false, data: [], error: err }));
  }, []);

  const filtered = list.data.filter(t => t.name.toLowerCase().includes(query.toLowerCase()) || (t.specialties||'').toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <h2>Trainers</h2>
      <input placeholder="Search trainers or specialty" className="input" value={query} onChange={(e) => setQuery(e.target.value)} />

      {list.loading ? <div className="muted">Loading trainers…</div> : list.error ? <div className="error">Unable to fetch trainers</div> : (
        <ul className="trainers-grid">
          {filtered.map(t => (
            <li key={t.id} className="trainer-card">
              <div className="avatar">{t.photo_url ? <img src={t.photo_url} alt={t.name} /> : t.name[0]}</div>
              <div className="trainer-info">
                <strong>{t.name}</strong>
                <div className="muted small">{t.title}</div>
                <div className="small">{t.short_bio}</div>
              </div>
              <div className="trainer-actions">
                <button className="btn small" onClick={() => navigate(`/trainers/${t.id}`)}>View</button>
              </div>
            </li>
          ))}
          {filtered.length === 0 && <li className="muted">No trainers match your search.</li>}
        </ul>
      )}
    </div>
  );
}
