// POST /api/patients/:id/medications/:medId/taken
router.post('/:id/medications/:medId/taken', requireAuth, (req, res) => {
  // For demo: store in-memory on patient object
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
