// server/routes/patients.js
const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');

// Demo in-memory patients (keep this or load from DB)
const patients = [
  { id: 'p1', name: 'Aarav Menon', age: 34, condition: 'Hypertension', medication: 'Amlodipine 5mg', nextAppointment: '2026-03-20', reminderText: 'Take medication daily at 9:00 AM.', reminderActive: true },
  { id: 'p2', name: 'Nisha Rao', age: 29, condition: 'Asthma', medication: 'Salbutamol inhaler', nextAppointment: '2026-04-02', reminderText: 'Use inhaler as needed.', reminderActive: true },
  { id: 'p3', name: 'Rohit Kumar', age: 58, condition: 'Type 2 Diabetes', medication: 'Metformin 500mg', nextAppointment: '2026-03-28', reminderText: 'Take Metformin with meals.', reminderActive: false }
];

// GET /api/patients
router.get('/', requireAuth, (req, res) => {
  const list = patients.map(p => ({ id: p.id, name: p.name, age: p.age, condition: p.condition }));
  res.json(list);
});

// GET /api/patients/:id/summary
router.get('/:id/summary', requireAuth, (req, res) => {
  const p = patients.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Patient not found' });
  res.json(p);
});

// GET /api/patients/:id/vitals
router.get('/:id/vitals', requireAuth, (req, res) => {
  const now = Date.now();
  const oneDay = 24*3600*1000;
  const sample = [
    { id: 'bp1', type: 'BP', value: '118/78', unit: 'mmHg', timestamp: new Date(now - 6*oneDay).toISOString() },
    { id: 'bp2', type: 'BP', value: '125/82', unit: 'mmHg', timestamp: new Date(now - 5*oneDay).toISOString() },
    { id: 'hr1', type: 'HR', value: 78, unit: 'bpm', timestamp: new Date(now - 2*oneDay).toISOString() }
  ];
  res.json(sample);
});

// GET /api/patients/:id/medications
router.get('/:id/medications', requireAuth, (req, res) => {
  // return demo meds; in real app load from DB
  res.json([{ id: 'm1', name: 'Amlodipine', dose: '5 mg', route: 'oral', schedule: 'daily', status: 'active' }]);
});

// POST /api/patients/:id/medications/:medId/taken
router.post('/:id/medications/:medId/taken', requireAuth, (req, res) => {
  const { id, medId } = req.params;
  const patient = patients.find(p => p.id === id);
  if (!patient) return res.status(404).json({ error: 'Patient not found' });
  patient.taken = patient.taken || [];
  const entry = { medId, at: new Date().toISOString(), user: req.user?.email || 'unknown' };
  patient.taken.push(entry);
  res.json({ ok: true, entry });
});

// GET /api/patients/:id/adherence
router.get('/:id/adherence', requireAuth, (req, res) => {
  const patient = patients.find(p => p.id === req.params.id);
  if (!patient) return res.status(404).json({ error: 'Patient not found' });
  res.json(patient.taken || []);
});

module.exports = router;
