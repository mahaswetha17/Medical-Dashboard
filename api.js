export async function fetchVitals(patientId) {
  const res = await fetch(`/api/patients/${patientId}/vitals`);
  return res.json();
}
export async function fetchMeds(patientId) {
  const res = await fetch(`/api/patients/${patientId}/medications`);
  return res.json();
}
