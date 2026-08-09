import React, { useEffect, useState } from 'react';
import api from '../api';

export default function TrainerProfile({ id, navigate, showToast }) {
  const [trainer, setTrainer] = useState({ loading: true, data: null, error: null });
  const [sessions, setSessions] = useState({ loading: true, data: [], error: null });

  useEffect(() => {
    setTrainer(t => ({ ...t, loading: true }));
    api.getTrainers().then(list => {
      const t = list.find(x => String(x.id) === String(id));
      if (!t) setTrainer({ loading: false, data: null, error: new Error('Trainer not found') });
      else setTrainer({ loading: false, data: t, error: null });
    }).catch(err => setTrainer({ loading: false, data: null, error: err }));

    setSessions(s => ({ ...s, loading: true }));
    api.getSessions({ trainer_id: id }).then(data => setSessions({ loading: false, data, error: null })).catch(err => setSessions({ loading: false, data: [], error: err }));
  }, [id]);

  return (
    <div>
      {trainer.loading ? <div className="muted">Loading trainer…</div> : trainer.error ? <div className="error">Unable to load trainer</div> : (
        <div className="trainer-profile">
          <div className="profile-head">
            <div className="avatar large">{trainer.data.photo_url ? <img src={trainer.data.photo_url} alt={trainer.data.name} /> : trainer.data.name[0]}</div>
            <div>
              <h2>{trainer.data.name}</h2>
              <div className="muted small">{trainer.data.title}</div>
              <p className="small">{trainer.data.short_bio}</p>
            </div>
          </div>

          <section>
            <h3>Upcoming Sessions</h3>
            {sessions.loading ? <div className="muted">Loading sessions…</div> : sessions.error ? <div className="error">Unable to fetch sessions</div> : (
              <ul className="session-list">
                {sessions.data.map(s => (
                  <li key={s.id} className="session-item">
                    <div>
                      <div className="chip">{s.class_type.name}</div>
                      <div className="session-meta">
                        <div><strong>{new Date(s.start_time).toLocaleString()}</strong></div>
                        <div className="small">{s.location}</div>
                      </div>
                    </div>
                    <div className="session-actions">
                      <div className={`spots ${s.spots_left === 0 ? 'full' : ''}`}>{s.spots_left} left</div>
                      <button className="btn small" onClick={() => navigate(`/classes/${s.id}`)}>View</button>
                    </div>
                  </li>
                ))}
                {sessions.data.length === 0 && <li className="muted">No upcoming sessions.</li>}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
