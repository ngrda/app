import { useRef, useState } from 'react';
import type { AppData } from '../data/storage';
import { paintDay } from '../domain/bulk';
import { swipeStep } from '../domain/swipe';
import { monthCells, toDateKey } from '../domain/calendar';
import { DaySheet, type DayActions } from './DaySheet';
import { NAMES } from '../i18n/dates';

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

interface Props extends DayActions {
  data: AppData;
  language: 'en' | 'es';
  onSave: (changes: Partial<AppData>) => void;
}

export function MonthView({ data, language, onSave, ...actions }: Props) {
  const [openDate, setOpenDate] = useState('');
  const [painting, setPainting] = useState(false);
  const start = useRef({ x: 0, y: 0 });
  const [selected, setSelected] = useState<string[]>([]);
  const typeIds = selected.filter((id) => data.shiftTypes.some((type) => type.id === id));
  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]);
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
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
        <button className="week-chip" style={{ border: 'none' }} aria-pressed={painting} onClick={() => setPainting(!painting)}>
          {painting ? (language === 'es' ? '✓ Listo' : '✓ Done') : language === 'es' ? '🖌 Pintar' : '🖌 Paint'}
        </button>
        {painting && data.shiftTypes.map((type) => (
          <button key={type.id} className="week-chip" aria-pressed={typeIds.includes(type.id)} onClick={() => toggle(type.id)}
            style={{ border: 'none', background: type.color, opacity: typeIds.includes(type.id) ? 1 : 0.4 }}>
            {type.name}
          </button>
        ))}
      </div>
      <div className="month-grid-head">
        {NAMES[language].days.split(',').map((day) => <div key={day}>{day}</div>)}
      </div>
      <div className="month-grid"
        onTouchStart={(e) => { start.current = { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY }; }}
        onTouchEnd={(e) => {
          const step = swipeStep(e.changedTouches[0]!.clientX - start.current.x, e.changedTouches[0]!.clientY - start.current.y);
          if (step) move(step);
        }}
        style={{ gridTemplateRows: `repeat(${cells.length / 7}, 1fr)` }}>
        {cells.map(({ date, key, outside }) => {
          const ids = new Set((data.shifts[key] ?? []).map((entry) => entry.typeId));
          const types = data.shiftTypes.filter((type) => ids.has(type.id));
          const colors = [...new Set(types.map((type) => type.color))];
          const notes = data.notes[key] ?? [];
          const first = colors[0];
          const classes = ['day-cell', outside && 'outside', key === today && 'today', first && 'painted',
            colors.length > 1 && 'multi-shift', notes.length > 0 && 'has-note', first && isLight(first) && 'note-on-light'];
          return (
            <button key={key} onClick={() => {
              if (!painting) setOpenDate(key);
              else if (typeIds.length) onSave({ shifts: paintDay(data.shifts, key, typeIds, () => crypto.randomUUID()) });
            }} className={classes.filter(Boolean).join(' ')} style={{ background: background(colors) }}>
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
      {openDate && (
        <DaySheet data={data} language={language} date={openDate} onSave={onSave} onClose={() => setOpenDate('')} {...actions} />
      )}
    </>
  );
}
