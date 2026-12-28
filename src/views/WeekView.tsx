import { useState } from 'react';
import { ChevronLeft, ChevronRight, NoteIcon, ShiftIcon } from '../components/icons';
import type { AppData } from '../domain/appData';
import { toDateKey } from '../domain/calendar';
import { textColor } from '../domain/colors';
import { shiftDurationHours } from '../domain/shiftMath';
import { weekDays } from '../domain/week';
import { NAMES, weekLabel } from '../i18n/dates';
import { WeekPicker } from './WeekPicker';

interface Props {
  data: AppData;
  language: 'en' | 'es';
  cursor: Date;
  setCursor: (date: Date) => void;
  onDay: (date: string) => void;
}

export function WeekView({ data, language, cursor, setCursor, onDay }: Props) {
  const [picker, setPicker] = useState(false);
  const weekdays = NAMES[language].days.split(',');
  const days = weekDays(cursor);
  const today = toDateKey(new Date());
  const move = (weeks: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + weeks * 7));

  return (
    <>
      <div className="dateflip">
        <button className="icon-btn" aria-label={language === 'es' ? 'Semana anterior' : 'Previous week'} onClick={() => move(-1)}><ChevronLeft /></button>
        <button className="picker-trigger" aria-haspopup="dialog" onClick={() => setPicker(true)}>
          <span className="today-label">{language === 'es' ? 'Semana' : 'Week'}</span>
          <span className="date-heading" style={{ fontSize: 'calc(19px * var(--fs-mult, 1))' }}>
            {weekLabel(days[0].date, days[6].date, language)}
          </span>
        </button>
        <button className="icon-btn" aria-label={language === 'es' ? 'Semana siguiente' : 'Next week'} onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <div className="week-list">
        {days.map(({ date, key }, index) => {
          const entries = data.shifts[key] ?? [];
          const shifts = entries.flatMap((entry) => {
            const type = data.shiftTypes.find((t) => t.id === entry.typeId);
            return type ? [{ entry, type }] : [];
          });
          const notes = data.notes[key] ?? [];
          const hours = shifts.reduce((sum, { type }) => sum + shiftDurationHours(type), 0);
          return (
            <button key={key} onClick={() => onDay(key)} className={key === today ? 'week-day-row today' : 'week-day-row'}>
              <div className="week-day-date">
                <div className="wd-dow">{weekdays[index]}</div>
                <div className="wd-num">{date.getDate()}</div>
              </div>
              <div className="week-day-body">
                {entries.length === 0 && notes.length === 0 ? (
                  <div className="week-empty">{language === 'es' ? 'Sin turnos' : 'No shifts'}</div>
                ) : (
                  <div className="week-chip-row">
                    {shifts.map(({ entry, type }) => (
                      <span key={entry.id} className="week-chip" style={{ background: type.color, color: textColor(type.color) }}>
                        <ShiftIcon name={type.icon} /><span>{type.name}</span>
                        {type.isWork && type.start && type.end && <span className="wc-time">{`${type.start}–${type.end}`}</span>}
                      </span>
                    ))}
                    {notes.map((note) => (
                      <span key={note.id} className="week-note-chip">
                        <NoteIcon />
                        {note.time && <span className="mono" style={{ fontSize: 'calc(10.5px * var(--fs-mult, 1))', opacity: .85 }}>{note.time}</span>}
                        <span>{note.text}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {hours > 0 && <div className="week-hours">{`${hours.toFixed(1)}h`}</div>}
            </button>
          );
        })}
      </div>
      {picker && (
        <WeekPicker cursor={cursor} language={language} onPick={setCursor} onClose={() => setPicker(false)} />
      )}
    </>
  );
}
