// server/reminders.js
// Simple in-memory reminders store for demo
const reminders = []; // { id, patientId, medId, timeISO, label, active }

function listForPatient(patientId) {
  return reminders.filter(r => r.patientId === patientId);
}

function addReminder(rem) {
  rem.id = `r${Date.now()}`;
  reminders.push(rem);
  return rem;
}

function updateReminder(id, patch) {
  const r = reminders.find(x => x.id === id);
  if (!r) return null;
  Object.assign(r, patch);
  return r;
}

module.exports = { reminders, listForPatient, addReminder, updateReminder };
