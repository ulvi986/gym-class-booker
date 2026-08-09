import React, { useEffect, useState } from 'react';
import api from '../api';

export default function SessionDetail({ id, navigate, showToast }) {
  const [state, setState] = useState({ loading: true, session: null, error: null, bookingInFlight: false });

  useEffect(() => {
    setState(s => ({ ...s, loading: true }));
    api.getSession(id).then(res => {
      // server returns { session, bookings_count, spots_left, waitlist_count }
      const session = res.session || res;
      setState({ loading: false, session, error: null, bookingInFlight: false });
    }).catch(err => setState({ loading: false, session: null, error: err, bookingInFlight: false }));
  }, [id]);

  async function bookNow() {
    if (!state.session) return;
    if (state.bookingInFlight) return;
    setState(s => ({ ...s, bookingInFlight: true }));
    // optimistic: if spots_left > 0, decrement local value
    const wasFull = state.session.spots_left === 0;
    const localSession = JSON.parse(JSON.stringify(state.session));
    if (!wasFull) localSession.spots_left = Math.max(0, localSession.spots_left - 1);
    try {
      await api.createBooking(state.session.id);
      showToast(wasFull ? 'Added to waitlist' : 'Booked successfully', 'success');
      setState(s => ({ ...s, session: localSession, bookingInFlight: false }));
    } catch (err) {
      const msg = err && err.body && err.body.error ? err.body.error : (err.message || 'Booking failed');
      showToast(msg, 'error');
      setState(s => ({ ...s, bookingInFlight: false }));
    }
  }

  if (state.loading) return <div className="muted">Loading session…</div>;
  if (state.error) return <div className="error">Unable to load session</div>;
  const s = state.session;
  return (
    <div className="session-detail">
      <div className="detail-row">
        <div>
          <h2>{s.class_type.name}</h2>
          <div className="muted small">{new Date(s.start_time).toLocaleString()} — {new Date(s.end_time).toLocaleString()}</div>
          <div className="muted small">Location: {s.location}</div>
          <p className="small">Duration: {s.class_type.duration_minutes} min • Capacity: {s.capacity}</p>
        </div>
        <div className="detail-actions">
          <div className={`spots big ${s.spots_left === 0 ? 'full' : ''}`}>{s.spots_left} left</div>
          <button className="btn primary" onClick={bookNow} disabled={state.bookingInFlight}>
            {state.bookingInFlight ? 'Processing…' : (s.spots_left === 0 ? 'Join Waitlist' : 'Book Class')}
          </button>
          <button className="btn" onClick={() => navigate('/classes')}>Back</button>
        </div>
      </div>

      <section>
        <h3>Trainer</h3>
        {s.trainer ? (
          <div className="trainer">
            <div className="avatar" aria-hidden>{s.trainer.photo_url ? <img src={s.trainer.photo_url} alt={s.trainer.name} /> : s.trainer.name[0]}</div>
            <div>
              <div><strong>{s.trainer.name}</strong></div>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <button className="link" onClick={() => navigate(`/trainers/${s.trainer.id}`)}>View profile</button>
            </div>
          </div>
        ) : <div className="muted">No trainer assigned.</div>}
      </section>

      <section>
        <h3>Booking Summary</h3>
        <div className="small muted">Booked: {s.bookings_count || '—'} • Waitlist: {s.waitlist_count || 0}</div>
      </section>
    </div>
  );
}
