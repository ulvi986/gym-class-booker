import React from 'react';

export default function Nav({ navigate, apiStatus }) {
  function go(e, to) {
    e.preventDefault();
    navigate(to);
  }
  return (
    <header className="nav">
      <div className="brand" role="banner">
        <a href="/" onClick={(e) => go(e, '/')} className="logo">Gym Class Booker</a>
      </div>
      <nav aria-label="Main navigation">
        <a href="/classes" onClick={(e) => go(e, '/classes')}>Classes</a>
        <a href="/trainers" onClick={(e) => go(e, '/trainers')}>Trainers</a>
        <a href="/account" onClick={(e) => go(e, '/account')}>Account</a>
        <a href="/admin" onClick={(e) => go(e, '/admin')}>Admin</a>
      </nav>
      <div className="status-dot" title={`API: ${apiStatus}`}>{apiStatus === 'ok' ? '●' : apiStatus === 'offline' ? '!' : '·'}</div>
    </header>
  );
}
