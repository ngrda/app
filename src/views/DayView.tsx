import { useState } from 'react';
import type { AppData } from '../data/storage';
import { toDateKey } from '../domain/calendar';
import { textColor } from '../domain/colors';
import { HOUR_HEIGHT, timelineBlock } from '../domain/timeline';

export function DayView({ data, language, start }: { data: AppData; language: 'en' | 'es'; start?: string }) {
  const [date, setDate] = useState(() => (start ? new Date(`${start}T00:00`) : new Date()));
  const key = toDateKey(date);
  const es = language === 'es';
  const move = (days: number) => setDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(language, options).format(date);

  const shifts = (data.shifts[key] ?? []).flatMap((entry) => {
    const type = data.shiftTypes.find((t) => t.id === entry.typeId);
    return type ? [{ entry, type }] : [];
  });
  const timed = shifts.filter(({ type }) => type.isWork && type.start && type.end);
  const allDay = shifts.filter((shift) => !timed.includes(shift));
  const notes = data.notes[key] ?? [];

  return (
    <>
      <div className="dateflip">
        <button className="icon-btn" aria-label="Previous day" onClick={() => move(-1)}>‹</button>
        <div style={{ textAlign: 'center' }}>
          <div className="today-label">{key === toDateKey(new Date()) ? (es ? 'Hoy' : 'Today') : format({ weekday: 'long' })}</div>
          <h2 className="date-heading">{format({ dateStyle: 'long' })}</h2>
        </div>
        <button className="icon-btn" aria-label="Next day" onClick={() => move(1)}>›</button>
      </div>
      {shifts.length === 0 && notes.length === 0 && (
        <div className="empty-state"><div className="title">{es ? 'Nada programado' : 'Nothing scheduled'}</div></div>
      )}
      <div className="agenda-list">
        {allDay.map(({ entry, type }) => (
          <div key={entry.id} className="agenda-item">
            <div className="agenda-body"><div className="agenda-name">{type.name}</div></div>
          </div>
        ))}
        {notes.map((note) => (
          <div key={note.id} className="agenda-item note-item">
            <div className="agenda-body"><div className="agenda-name">{note.text}</div></div>
          </div>
        ))}
      </div>
      {timed.length > 0 && (
        <div className="timeline-wrap" style={{ height: 24 * HOUR_HEIGHT, marginTop: 14 }}>
          <div className="timeline-hours">
            {Array.from({ length: 24 }, (_, hour) => (
              <div key={hour} className="hour-row"><span className="hour-label">{String(hour).padStart(2, '0')}:00</span></div>
            ))}
          </div>
          <div className="timeline-events">
            {timed.map(({ entry, type }) => (
              <div key={entry.id} className="timeline-event"
                style={{ ...timelineBlock(type.start, type.end), background: type.color, color: textColor(type.color) }}>
                <div className="te-name">{type.name}</div>
                <div className="te-time">{type.start}–{type.end}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
