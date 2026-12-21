// Opt-in, page-open reminders only. This is NOT background web push.
export const REMINDER_CATEGORIES = ['adhkarMorning','adhkarEvening','tasks','goals','achievements'];
export const DEFAULT_REMINDERS = Object.freeze({
  enabled: false, adhkarMorning: true, adhkarEvening: true,
  tasks: true, goals: true, achievements: true,
  morningTime: '07:00', eveningTime: '18:00', quietStart: '22:00', quietEnd: '07:00',
});
export function inQuietHours(time, start, end) {
  if (start === end) return false;
  return start < end ? time >= start && time < end : time >= start || time < end;
}
export function dueReminders(prefs, now, context = {}) {
  if (!prefs.enabled) return [];
  const time = now.toTimeString().slice(0, 5);
  if (inQuietHours(time, prefs.quietStart, prefs.quietEnd)) return [];
  const lang = context.language === 'en' ? 'en' : 'ar';
  const messages = {
    adhkarMorning: ['أذكار الصباح: دقائق مباركة لبداية يومك', 'Morning adhkar: a mindful start to your day'],
    adhkarEvening: ['أذكار المساء: وقت السكينة والذكر', 'Evening adhkar: take a moment to reflect'],
    tasks: ['راجع مهام اليوم وحدد أولويتك التالية', 'Review today’s tasks and your next priority'],
    goals: ['خطوة صغيرة اليوم تقربك من هدفك', 'A small step today brings your goal closer'],
    achievements: ['أحسنت! راجع ما أنجزته اليوم', 'Well done! Reflect on your progress today'],
  };
  const candidates = [
    ['adhkarMorning', prefs.morningTime],
    ['adhkarEvening', prefs.eveningTime],
    ['tasks', '09:00'],
    ['goals', '13:00'],
    ['achievements', '20:00'],
  ];
  return candidates.filter(([key, at]) => prefs[key] && at === time &&
    (key !== 'achievements' || (context.completedCount ?? 0) > 0))
    .map(([key]) => ({key, title: 'AmanahLife', body: messages[key][lang === 'en' ? 1 : 0]}));
}
export function startPageReminders(getPreferences, getContext) {
  if (typeof window === 'undefined' || !('Notification' in window)) return () => {};
  let lastKey = '';
  const tick = () => {
    if (Notification.permission !== 'granted') return;
    const now = new Date();
    const dateKey = now.toLocaleDateString('en-CA') + ':' + now.toTimeString().slice(0,5);
    if (lastKey === dateKey) return;
    lastKey = dateKey;
    for (const reminder of dueReminders(getPreferences(), now, getContext())) {
      new Notification(reminder.title, {body: reminder.body, tag: reminder.key + dateKey});
    }
  };
  tick();
  const interval = window.setInterval(tick, 30000);
  return () => window.clearInterval(interval);
}
