// client/src/components/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import BPChart from './BPChart';
import { scheduleReminders } from '../reminderScheduler';

/**
 * Dashboard component
 * Props: { patientId }
 */
export default function Dashboard({ patientId }) {
  const [patient, setPatient] = useState(null);
  const [vitals, setVitals] = useState([]);
  const [meds, setMeds] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snoozeMenuFor, setSnoozeMenuFor] = useState(null);

  // Helper to include token in requests
  function authFetch(path, opts = {}) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(path, { ...opts, headers });
  }

  // Export CSV helper
  function exportCSV(filename, rows) {
    if (!rows || rows.length === 0) {
      toast.info('No data to export');
      return;
    }
    const header = Object.keys(rows[0]);
    const csvRows = [header.join(',')];
    rows.forEach(r => {
      const line = header.map(h => {
        const v = r[h] ?? '';
        return `"${String(v).replace(/"/g, '""')}"`;
      }).join(',');
      csvRows.push(line);
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Load patient summary, vitals, meds and reminders
  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const [pRes, vRes, mRes] = await Promise.all([
          authFetch(`/api/patients/${patientId}/summary`),
          authFetch(`/api/patients/${patientId}/vitals`),
          authFetch(`/api/patients/${patientId}/medications`)
        ]);

        const p = pRes.ok ? await pRes.json() : null;
        const v = vRes.ok ? await vRes.json() : [];
        const m = mRes.ok ? await mRes.json() : [];

        if (!mounted) return;
        setPatient(p);
        setVitals(v);
        setMeds(m);
      } catch (err) {
        console.error('Load error', err);
        toast.error('Failed to load patient data');
        if (mounted) {
          setPatient(null);
          setVitals([]);
          setMeds([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    async function loadExtras() {
      try {
        const token = localStorage.getItem('token');
        const rRes = await fetch(`/api/reminders/${patientId}`, { headers: { Authorization: `Bearer ${token}` } });
        const list = rRes.ok ? await rRes.json() : [];
        setReminders(list);
        scheduleReminders(list);
      } catch (err) {
        console.error('Reminders load error', err);
      }
    }

    load();
    loadExtras();

    const interval = setInterval(load, 15000); // refresh every 15s
    return () => { mounted = false; clearInterval(interval); };
  }, [patientId]);

  // open snooze menu
  function openSnoozeMenu(med) {
    setSnoozeMenuFor(prev => (prev === med.id ? null : med.id));
  }

  // mark medication as taken
  async function takeNow(med) {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/patients/${patientId}/medications/${med.id}/taken`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        toast.success(`Marked ${med.name} as taken`);
      } else {
        const txt = await res.text();
        console.error('Take now failed', res.status, txt);
        toast.error('Failed to mark taken');
      }
    } catch (err) {
      console.error('Take now error', err);
      toast.error('Failed to mark taken');
    } finally {
      setSaving(false);
    }
  }

  // create a reminder for a med
  async function createReminderForMed(med, timeISO) {
    try {
      const token = localStorage.getItem('token');
      const body = { medId: med.id, timeISO: timeISO || new Date(Date.now() + 5*60000).toISOString(), label: `${med.name} reminder` };
      const res = await fetch(`/api/reminders/${patientId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const txt = await res.text();
        console.error('Create reminder failed', res.status, txt);
        toast.error('Failed to create reminder');
        return;
      }
      toast.success('Reminder created');
      // refresh reminders and schedule them
      const listRes = await fetch(`/api/reminders/${patientId}`, { headers: { Authorization: `Bearer ${token}` } });
      const list = listRes.ok ? await listRes.json() : [];
      setReminders(list);
      scheduleReminders(list);
    } catch (err) {
      console.error('Create reminder error', err);
      toast.error('Failed to create reminder');
    }
  }

  // quick snooze helper
  async function snoozeReminderQuick(med, minutes = 10) {
    try {
      const token = localStorage.getItem('token');
      const rRes = await fetch(`/api/reminders/${patientId}`, { headers: { Authorization: `Bearer ${token}` } });
      const list = rRes.ok ? await rRes.json() : [];
      const rem = list.find(r => r.medId === med.id) || list[0];
      if (!rem) {
        await createReminderForMed(med, new Date(Date.now() + minutes * 60000).toISOString());
        return;
      }
      const newTime = new Date(Date.now() + minutes * 60000).toISOString();
      const patchRes = await fetch(`/api/reminders/${patientId}/${rem.id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeISO: newTime })
      });
      if (!patchRes.ok) {
        const txt = await patchRes.text();
        console.error('Snooze failed', patchRes.status, txt);
        toast.error('Snooze failed');
        return;
      }
      toast.info('Snoozed');
      const updated = await (await fetch(`/api/reminders/${patientId}`, { headers: { Authorization: `Bearer ${token}` } })).json();
      setReminders(updated);
      scheduleReminders(updated);
    } catch (err) {
      console.error('Snooze error', err);
      toast.error('Snooze failed');
    } finally {
      setSnoozeMenuFor(null);
    }
  }

  if (loading) return <div style={{ padding: 20 }}>Loading dashboard…</div>;
  if (!patient) return <div style={{ padding: 20 }}>Patient not found or unauthorized.</div>;

  return (
    <div style={{ padding: 20 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div>
          <h1 style={{ color: '#0f4ff5' }}>{patient.name}</h1>
          <div style={{ color: '#9fb6c9' }}>Age: {patient.age} — Condition: {patient.condition}</div>
          <div style={{ color: '#9fb6c9', marginTop: 6 }}>Next Appointment: {patient.nextAppointment}</div>
        </div>

        <div style={{ minWidth: 260 }}>
          <div style={{ background: 'linear-gradient(90deg,#0f4ff5,#00c2a8)', padding: 12, borderRadius: 10, color: '#04202a' }}>
            <div style={{ fontWeight: 800 }}>💊 Medicine Reminder</div>
            <div style={{ marginTop: 8 }}>{patient.reminderText}</div>
            <div style={{ marginTop: 8, fontWeight: 700 }}>{patient.reminderActive ? '✔ Reminder Active' : 'Reminder Off'}</div>
          </div>
        </div>
      </header>

      <main style={{ display: 'flex', gap: 24, marginTop: 20 }}>
        <section style={{ flex: 1 }}>
          <h2>Vitals</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12 }}>
            {vitals.length === 0 ? <div style={{ color: '#9fb6c9' }}>No vitals</div> :
              vitals.map(v => (
                <div key={v.id} style={{ background: '#0b1220', padding: 12, borderRadius: 10, border: '1px solid rgba(255,255,255,0.03)' }}>
                  <div style={{ fontWeight: 700, color: '#cfe9ff' }}>{v.type}</div>
                  <div style={{ fontSize: 20, marginTop: 6 }}>{v.value} <span style={{ color: '#9fb6c9' }}>{v.unit}</span></div>
                  <div style={{ color: '#9fb6c9', marginTop: 6 }}>{new Date(v.timestamp).toLocaleString()}</div>
                </div>
              ))
            }
          </div>

          <div style={{ marginTop: 18 }}>
            <button onClick={() => exportCSV('vitals.csv', vitals)} style={{ marginRight: 8, padding: '8px 12px', background: '#0f4ff5', color: '#fff', border: 'none', borderRadius: 6 }}>Export Vitals CSV</button>
            <button onClick={() => exportCSV('meds.csv', meds)} style={{ padding: '8px 12px', background: '#00c2a8', color: '#04202a', border: 'none', borderRadius: 6 }}>Export Meds CSV</button>
          </div>
        </section>

        <aside style={{ width: 460 }}>
          <h2>Weekly Blood Pressure Tracking</h2>
          <BPChart dataPoints={vitals.filter(x => x.type === 'BP')} />

          {/* Medications list */}
          <h3 style={{ marginTop: 18 }}>Medications</h3>
          <div>
            {meds.length === 0 ? (
              <div style={{ color: '#9fb6c9' }}>No medications</div>
            ) : (
              meds.map(m => (
                <div
                  key={m.id}
                  className="med-row"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#071a2a',
                    padding: 10,
                    borderRadius: 8,
                    marginBottom: 8
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{m.name}</div>
                    <div style={{ color: '#9fb6c9', fontSize: 13 }}>{m.dose} — {m.route} — {m.schedule}</div>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => takeNow(m)}
                      disabled={saving}
                      className="btn btn-primary"
                      aria-label={`Mark ${m.name} as taken`}
                    >
                      Take Now
                    </button>

                    <button
                      onClick={() => createReminderForMed(m)}
                      className="btn btn-accent"
                      aria-label={`Create reminder for ${m.name}`}
                    >
                      Remind me
                    </button>

                    <div style={{ position: 'relative' }}>
                      <button
                        onClick={() => openSnoozeMenu(m)}
                        className="btn btn-ghost"
                        aria-haspopup="menu"
                        aria-expanded={snoozeMenuFor === m.id}
                      >
                        ⋯
                      </button>

                      {snoozeMenuFor === m.id && (
                        <div className="snooze-menu" role="menu" style={{ position: 'absolute', right: 0, top: '110%', background: '#0b1220', borderRadius: 8, padding: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}>
                          <button onClick={() => snoozeReminderQuick(m, 10)} className="btn small">Snooze 10m</button>
                          <button onClick={() => snoozeReminderQuick(m, 60)} className="btn small">Snooze 1h</button>
                          <button onClick={() => snoozeReminderQuick(m, 24*60)} className="btn small">Snooze 1d</button>
                          <div style={{ marginTop: 6 }}>
                            <button onClick={() => setSnoozeMenuFor(null)} className="btn small-ghost">Close</button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <h3 style={{ marginTop: 18 }}>Reminders</h3>
          <div>
            {reminders.length === 0 ? <div style={{ color: '#9fb6c9' }}>No reminders</div> :
              reminders.map(r => (
                <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#071a2a', padding: 10, borderRadius: 8, marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.label || 'Medication Reminder'}</div>
                    <div style={{ color: '#9fb6c9', fontSize: 13 }}>{new Date(r.timeISO).toLocaleString()}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => snoozeReminderQuick({ id: r.medId ? r.medId : r.id }, 10)} style={{ padding: '6px 10px', background: '#ffd166', color: '#04202a', border: 'none', borderRadius: 6 }}>Snooze 10m</button>
                    <button onClick={() => snoozeReminderQuick({ id: r.medId ? r.medId : r.id }, 60)} style={{ padding: '6px 10px', background: '#ff6b6b', color: '#fff', border: 'none', borderRadius: 6 }}>Snooze 1h</button>
                  </div>
                </div>
              ))
            }
          </div>
        </aside>
      </main>
    </div>
  );
}
