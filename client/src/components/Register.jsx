import React, { useState } from 'react';
import api from '../api';

export default function Register({ onRegister, showToast }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.register({ name, email, password });
      if (res && res.token) {
        localStorage.setItem('token', res.token);
        showToast('Welcome! Account created', 'success');
        onRegister && onRegister(res);
      } else {
        // backend may not implement
        showToast('Registration endpoint not implemented. Demo: storing fake token', 'info');
        localStorage.setItem('token', 'demo-token');
        onRegister && onRegister({ token: 'demo-token' });
      }
    } catch (err) {
      showToast('Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <h2>Create account</h2>
      <form onSubmit={submit}>
        <label>Name
          <input required value={name} onChange={e=>setName(e.target.value)} />
        </label>
        <label>Email
          <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} />
        </label>
        <label>Password
          <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        </label>
        <div className="form-actions">
          <button className="btn primary" disabled={loading}>{loading ? 'Creating…' : 'Create account'}</button>
        </div>
      </form>
    </div>
  );
}
