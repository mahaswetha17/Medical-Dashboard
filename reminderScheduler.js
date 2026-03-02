// client/src/reminderScheduler.js
export function scheduleReminders(reminders) {
  // clear existing timers
  if (window._reminderTimers) {
    window._reminderTimers.forEach(t => clearTimeout(t));
  }
  window._reminderTimers = [];

  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') Notification.requestPermission();

  reminders.forEach(r => {
    if (!r.active) return;
    const when = new Date(r.timeISO).getTime();
    const now = Date.now();
    const delay = when - now;
    if (delay <= 0) return; // past
    const t = setTimeout(() => {
      if (Notification.permission === 'granted') {
        new Notification(r.label || 'Medication Reminder', { body: `Time to take medication`, tag: r.id });
      }
      import('react-toastify').then(({ toast }) => toast.info(`${r.label || 'Medication'} — time to take`));
    }, delay);
    window._reminderTimers.push(t);
  });
}
