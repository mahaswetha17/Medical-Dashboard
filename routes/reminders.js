// server/routes/reminders.js
const express = require('express');
const router = express.Router();
const { listForPatient, addReminder, updateReminder } = require('../reminders');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/:patientId', requireAuth, (req, res) => {
  res.json(listForPatient(req.params.patientId));
});

router.post('/:patientId', requireAuth, (req, res) => {
  const { timeISO, medId, label } = req.body || {};
  if (!timeISO || !medId) return res.status(400).json({ error: 'timeISO and medId required' });
  const r = addReminder({ patientId: req.params.patientId, timeISO, medId, label, active: true });
  res.json(r);
});

router.patch('/:patientId/:id', requireAuth, (req, res) => {
  const r = updateReminder(req.params.id, req.body);
  if (!r) return res.status(404).json({ error: 'Reminder not found' });
  res.json(r);
});

module.exports = router;
