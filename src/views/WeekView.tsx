import { useState } from 'react';
import type { AppData } from '../data/storage';
import { toDateKey } from '../domain/calendar';
import { shiftDurationHours } from '../domain/shiftMath';
import { weekDays } from '../domain/week';
import { NAMES, weekLabel } from '../i18n/dates';

const textColor = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 >= 128 ? '#14161F' : '#FFFFFF';
};

export function WeekView({ data, language }: { data: AppData; language: 'en' | 'es' }) {
  const [cursor, setCursor] = useState(() => new Date());
  const days = weekDays(cursor);
  const today = toDateKey(new Date());
  const move = (weeks: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + weeks * 7));

  return (
    <>
      <div className="dateflip">
        <button className="icon-btn" aria-label="Previous week" onClick={() => move(-1)}>‹</button>
        <div style={{ textAlign: 'center' }}>
          <div className="today-label">{language === 'es' ? 'Semana' : 'Week'}</div>
          <h2 className="date-heading" style={{ fontSize: 'calc(19px * var(--fs-mult, 1))' }}>
            {weekLabel(days[0]!.date, days[6]!.date, language)}
          </h2>
        </div>
        <button className="icon-btn" aria-label="Next week" onClick={() => move(1)}>›</button>
      </div>
      <div className="week-list">
        {days.map(({ date, key }, index) => {
          const shifts = (data.shifts[key] ?? []).flatMap((entry) => {
            const type = data.shiftTypes.find((t) => t.id === entry.typeId);
            return type ? [{ entry, type }] : [];
          });
          const notes = data.notes[key] ?? [];
          const hours = shifts.reduce((sum, { type }) => sum + shiftDurationHours(type), 0);
          return (
            <div key={key} className={key === today ? 'week-day-row today' : 'week-day-row'}>
              <div className="week-day-date">
                <div className="wd-dow">{NAMES[language].days.split(',')[index]}</div>
                <div className="wd-num">{date.getDate()}</div>
              </div>
              <div className="week-day-body">
                {shifts.length === 0 && notes.length === 0 ? (
                  <div className="week-empty">{language === 'es' ? 'Sin turnos' : 'No shifts'}</div>
                ) : (
                  <div className="week-chip-row">
                    {shifts.map(({ entry, type }) => (
                      <span key={entry.id} className="week-chip" style={{ background: type.color, color: textColor(type.color) }}>
                        <span>{type.name}</span>
                        {type.isWork && type.start && type.end && <span className="wc-time">{type.start}–{type.end}</span>}
                      </span>
                    ))}
                    {notes.map((note) => (
                      <span key={note.id} className="week-note-chip"><span>{note.text}</span></span>
                    ))}
                  </div>
                )}
              </div>
              {hours > 0 && <div className="week-hours">{hours.toFixed(1)}h</div>}
            </div>
          );
        })}
      </div>
    </>
  );
}
