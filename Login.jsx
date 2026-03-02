import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('doctor@example.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const text = await res.text();
      if (!text) throw new Error(`Empty response (status ${res.status})`);
      let data;
      try { data = JSON.parse(text); } catch (err) { throw new Error(`Invalid JSON: ${text}`); }
      if (!res.ok) throw new Error(data.error || `Login failed (status ${res.status})`);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      nav('/patients');
    } catch (err) {
      console.error('Login failed', err);
      setError(err.message);
    }
  }

  return (
    <div style={{ maxWidth:420, margin:'60px auto', padding:20 }}>
      <h2 style={{ color:'#0f4ff5' }}>Sign in</h2>
      <form onSubmit={submit}>
        <div style={{ marginBottom:10 }}>
          <label>Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} style={{ width:'100%', padding:8 }} />
        </div>
        <div style={{ marginBottom:10 }}>
          <label>Password</label>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{ width:'100%', padding:8 }} />
        </div>
        {error && <div style={{ color:'salmon', marginBottom:10 }}>{error}</div>}
        <button type="submit" style={{ background:'#0f4ff5', color:'#fff', padding:'8px 12px', border:'none', borderRadius:6 }}>Sign in</button>
      </form>
    </div>
  );
}
