import { useEffect } from 'react';
import type { AppData } from './data/storage';
import { dueReminders } from './domain/reminders';

const KEY = 'rota:remindersFired';

// Reminders only work while the app is open.
export function useReminders(data: AppData, language: 'en' | 'es') {
  useEffect(() => {
    function check() {
      if (!data.settings.remindersEnabled || !('Notification' in window) || Notification.permission !== 'granted') return;
      try {
        const fired = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, number>;
        for (const reminder of dueReminders(data.notes, new Date(), fired)) {
          new Notification(language === 'es' ? 'Recordatorio' : 'Reminder', { body: `${reminder.date} ${reminder.time}: ${reminder.text}` });
          localStorage.setItem(KEY, JSON.stringify(Object.assign(fired, { [reminder.id]: Date.now() })));
        }
      } catch (error) {
        console.error('Reminder failed', error);
      }
    }
    check();
    const timer = window.setInterval(check, 30_000);
    return () => window.clearInterval(timer);
  }, [data, language]);
}
