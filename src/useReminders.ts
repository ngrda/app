import { useEffect } from 'react';
import type { AppData } from './domain/appData';
import { dueReminders, weeklyDigest } from './domain/reminders';
import { showReminder } from './notifications';

const KEY = 'rota:remindersFired';
const WEEKLY = 'rota:weeklyDigestFired';
const pending = new Set<string>();

function history(key: string): Record<string, number> {
  return JSON.parse(localStorage.getItem(key) ?? '{}');
}

async function deliver(key: string, id: string, title: string, body: string) {
  const tag = key + ':' + id;
  if (pending.has(tag)) return;
  pending.add(tag);
  try {
    await showReminder(title, body, tag);
    const fired = key === WEEKLY ? {} : history(key);
    localStorage.setItem(key, JSON.stringify({ ...fired, [id]: Date.now() }));
  } catch (error) {
    console.error('Reminder failed', error);
  } finally {
    pending.delete(tag);
  }
}

// Timers can be suspended in the background. Recheck when the page resumes.
export function useReminders(data: AppData, language: 'en' | 'es') {
  useEffect(() => {
    if (!data.settings.weeklyDigestEnabled && !data.settings.remindersEnabled) return;
    function check() {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      if (data.settings.weeklyDigestEnabled) {
        try {
          const digest = weeklyDigest(data.notes, new Date(), history(WEEKLY), language);
          if (digest) void deliver(WEEKLY, digest.key, digest.title, digest.body);
        } catch (error) {
          console.error('Weekly summary failed', error);
        }
      }
      if (!data.settings.remindersEnabled) return;
      try {
        for (const reminder of dueReminders(data.notes, new Date(), history(KEY))) {
          void deliver(KEY, reminder.id, language === 'es' ? 'Recordatorio' : 'Reminder',
            `${reminder.date} ${reminder.time}: ${reminder.text}`);
        }
      } catch (error) {
        console.error('Reminder failed', error);
      }
    }
    check();
    const timer = window.setInterval(check, 30_000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pageshow', check);
    };
  }, [data, language]);
}
