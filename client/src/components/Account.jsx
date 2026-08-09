import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Account({ navigate, showToast }) {
  const [me, setMe] = useState({ loading: true, data: null, error: null });
  const [bookings, setBookings] = useState({ loading: true, data: [], error: null });

  useEffect(() => {
    api.me().then(d => setMe({ loading: false, data: d, error: null })).catch(err => setMe({ loading: false, data: null, error: err }));
    api.getBookings().then(b => setBookings({ loading: false, data: b, error: null })).catch(err => setBookings({ loading: false, data: [], error: err }));
  }, []);

  async function cancel(bid) {
    const confirm = window.confirm('Cancel this booking?');
    if (!confirm) return;
    try {
      await api.cancelBooking(bid);
      setBookings(s => ({ ...s, data: s.data.filter(x => x.id !== bid) }));
      showToast('Booking cancelled', 'success');
    } catch (err) {
      showToast('Unable to cancel booking', 'error');
    }
  }

  return (
    <div>
      <h2>Account</h2>
      {me.loading ? <div className="muted">Loading account…</div> : me.error ? (
        <div>
          <div className="muted">Not logged in.</div>
          <button className="btn" onClick={() => navigate('/login')}>Log in</button>
        </div>
      ) : (
        <div className="account-head">
          <div>
            <strong>{me.data.name || me.data.email}</strong>
            <div className="muted small">{me.data.email}</div>
            <div className="muted small">Role: {me.data.role}</div>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <button className="btn" onClick={() => { localStorage.removeItem('token'); showToast('Logged out'); navigate('/'); }}>Logout</button>
          </div>
        </div>
      )}

      <section>
        <h3>Upcoming Bookings</h3>
        {bookings.loading ? <div className="muted">Loading bookings…</div> : bookings.error ? <div className="error">Unable to load bookings</div> : (
          <ul className="session-list">
            {bookings.data.map(b => (
              <li key={b.id} className="session-item">
                <div>
                  <div className="session-meta"><strong>{b.session ? b.session.start_time : '—'}</strong></div>
                  <div className="small">{b.session ? b.session.class_type.name : ''}</div>
                </div>
                <div className="session-actions">
                  <button className="btn small" onClick={() => navigate(`/classes/${b.session ? b.session.id : ''}`)}>View</button>
                  <button className="btn danger small" onClick={() => cancel(b.id)}>Cancel</button>
                </div>
              </li>
            ))}
            {bookings.data.length === 0 && <li className="muted">You have no upcoming bookings.</li>}
          </ul>
        )}
      </section>
    </div>
  );
}
