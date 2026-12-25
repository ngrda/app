import { useState } from 'react';
import type { AppData } from '../data/storage';
import { monthCells, toDateKey } from '../domain/calendar';

const NAMES = {
  en: { months: 'January,February,March,April,May,June,July,August,September,October,November,December', days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun' },
  es: { months: 'Enero,Febrero,Marzo,Abril,Mayo,Junio,Julio,Agosto,Septiembre,Octubre,Noviembre,Diciembre', days: 'Lun,Mar,Mié,Jue,Vie,Sáb,Dom' },
};

function abbreviation(name: string) {
  const parts = name.trim().split(/\s*(?:&|\by\b|\band\b)\s*/i).filter(Boolean);
  if (parts.length >= 2) return parts.map((part) => part[0]).join('/').toUpperCase();
  const [first = '', second] = name.trim().split(/\s+/);
  return (second ? `${first.charAt(0)}${second.charAt(0)}` : first.slice(0, 2)).toUpperCase();
}

const isLight = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 >= 128;
};

function background(colors: string[]) {
  if (colors.length < 2) return colors[0];
  const step = 100 / colors.length;
  return `linear-gradient(135deg, ${colors.map((color, i) => `${color} ${i * step}% ${(i + 1) * step}%`).join(', ')})`;
}

export function MonthView({ data, language }: { data: AppData; language: 'en' | 'es' }) {
  const [cursor, setCursor] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const cells = monthCells(cursor.getFullYear(), cursor.getMonth());
  const today = toDateKey(new Date());
  const move = (step: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + step, 1));

  return (
    <>
      <div className="dateflip">
        <button className="icon-btn" aria-label="Previous month" onClick={() => move(-1)}>‹</button>
        <h2 className="date-heading" style={{ fontSize: 'calc(13px * var(--fs-mult, 1))' }}>{NAMES[language].months.split(',')[cursor.getMonth()]} {cursor.getFullYear()}</h2>
        <button className="icon-btn" aria-label="Next month" onClick={() => move(1)}>›</button>
      </div>
      <div className="month-grid-head">
        {NAMES[language].days.split(',').map((day) => <div key={day}>{day}</div>)}
      </div>
      <div className="month-grid" style={{ gridTemplateRows: `repeat(${cells.length / 7}, 1fr)` }}>
        {cells.map(({ date, key, outside }) => {
          const ids = new Set((data.shifts[key] ?? []).map((entry) => entry.typeId));
          const types = data.shiftTypes.filter((type) => ids.has(type.id));
          const colors = [...new Set(types.map((type) => type.color))];
          const notes = data.notes[key] ?? [];
          const first = colors[0];
          const classes = ['day-cell', outside && 'outside', key === today && 'today', first && 'painted',
            colors.length > 1 && 'multi-shift', notes.length > 0 && 'has-note', first && isLight(first) && 'note-on-light'];
          return (
            <button key={key} className={classes.filter(Boolean).join(' ')} style={{ background: background(colors) }}>
              <span className="dnum">{date.getDate()}</span>
              {notes.length > 0 && (
                <div className="day-notes-wrap">
                  {notes.slice(0, 5).map((note) => <div key={note.id} className="day-note-badge">{note.text}</div>)}
                </div>
              )}
              {types.length > 0 && (
                <span className="dtype">
                  {types.slice(0, 2).map((type) => abbreviation(type.name)).join('/')}
                  {types.length > 2 && `+${types.length - 2}`}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
