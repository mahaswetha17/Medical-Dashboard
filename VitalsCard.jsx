import React from 'react';
export default function VitalsCard({ vitals }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
      {vitals.map(v => (
        <div key={v.id} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 6 }}>
          <div style={{ fontWeight: 600 }}>{v.type}</div>
          <div style={{ fontSize: 20 }}>{v.value} {v.unit}</div>
          <div style={{ color: '#666', fontSize: 12 }}>{new Date(v.timestamp).toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}
