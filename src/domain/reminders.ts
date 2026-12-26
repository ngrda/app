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
