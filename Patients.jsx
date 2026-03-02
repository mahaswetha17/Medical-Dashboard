import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function authFetch(path, opts = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(path, { ...opts, headers });
}

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await authFetch('/api/patients');
        if (!res.ok) {
          console.error('Patients fetch failed', res.status);
          setPatients([]);
        } else {
          setPatients(await res.json());
        }
      } catch (err) {
        console.error(err);
        setPatients([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div style={{ padding:20 }}>Loading patients…</div>;

  return (
    <div style={{ padding:20 }}>
      <h1 style={{ color:'#0f4ff5' }}>Patients</h1>
      <ul>
        {patients.map(p => (
          <li key={p.id} style={{ marginBottom:10 }}>
            <Link to={`/patients/${p.id}`} style={{ color:'#fff' }}>
              <strong>{p.name}</strong> — {p.age} — {p.condition}
            </Link>
          </li>
        ))}
      </ul>
      <div style={{ marginTop:20 }}>
        <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = '/login'; }} style={{ background:'#ff6b6b', color:'#fff', padding:'8px 12px', border:'none', borderRadius:6 }}>Sign out</button>
      </div>
    </div>
  );
}
