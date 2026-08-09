import React, { useState } from 'react';
import api from '../api';

export default function Login({ onLogin, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.login(email, password);
      if (res && res.token) {
        localStorage.setItem('token', res.token);
        showToast('Welcome back', 'success');
        onLogin && onLogin(res);
      } else {
        // backend may not implement; simulate
        showToast('Login endpoint not implemented. Demo: storing fake token', 'info');
        localStorage.setItem('token', 'demo-token');
        onLogin && onLogin({ token: 'demo-token' });
      }
    } catch (err) {
      showToast('Login failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <h2>Login</h2>
      <form onSubmit={submit}>
        <label>Email
          <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} />
        </label>
        <label>Password
          <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        </label>
        <div className="form-actions">
          <button className="btn primary" disabled={loading}>{loading ? 'Logging in…' : 'Login'}</button>
          <button type="button" className="btn" onClick={() => showToast('Passwordless demo: any credentials work')}>Forgot?</button>
        </div>
      </form>
    </div>
  );
}
