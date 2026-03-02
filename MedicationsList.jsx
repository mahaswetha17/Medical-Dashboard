import React from 'react';

export default function MedicationsList({ meds }) {
  return (
    <div style={{ marginTop: 20 }}>
      <h3>Medications</h3>
      <ul>
        {meds.map(m => (
          <li key={m.id}>
            <strong>{m.name}</strong> — {m.dose} {m.route} — {m.schedule} — <em>{m.status}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}
