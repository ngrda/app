import { toDateKey } from './calendar';

type Notes = Record<string, { id: string; text: string; time?: string; notify?: boolean; notifyHours?: number }[]>;

// Every date is checked, so a long lead time can reach back into earlier days.
export function dueReminders(notes: Notes, now: Date, fired: Record<string, number>) {
  return Object.entries(notes).flatMap(([date, list]) =>
    list.flatMap((note) => {
      const id = `${date}:${note.id}`;
      if (!note.notify || !note.time || fired[id]) return [];
      const event = new Date(`${date}T${note.time}`).getTime();
      const lead = (note.notifyHours && note.notifyHours > 0 ? note.notifyHours : 1) * 3_600_000;
      return now.getTime() >= event - lead && now.getTime() < event ? [{ id, date, time: note.time, text: note.text }] : [];
    }),
  );
}

// The original summary covers Sunday through Saturday in local time.
export function weeklyDigest(notes: Notes, now: Date, fired: Record<string, number>, language: 'es' | 'en') {
  const key = toDateKey(now);
  if (now.getDay() !== 0 || fired[key]) return null;

  const es = language === 'es';
  const dateLabel = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' });
  const lines: string[] = [];
  let count = 0;
  for (let offset = 0; offset < 7; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    for (const note of notes[toDateKey(day)] ?? []) {
      count++;
      if (lines.length < 5) lines.push(`${dateLabel.format(day)}: ${note.text}`);
    }
  }
  const plural = count === 1 ? '' : 's';
  if (!count) lines.push(es ? 'No tienes notas programadas esta semana.' : 'You have no notes scheduled this week.');
  else lines.unshift(es ? `Tienes ${count} nota${plural} esta semana:` : `You have ${count} note${plural} this week:`);
  if (count > 5) lines.push(es ? `…y ${count - 5} más` : `…and ${count - 5} more`);
  return { key, title: es ? 'Notas de esta semana' : "This week's notes", body: lines.join('\n') };
}
