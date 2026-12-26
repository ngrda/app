import { useEffect, useRef, useState } from 'react';
import type { AppData } from '../data/storage';
import { paintDay } from '../domain/bulk';
import { swipeStep } from '../domain/swipe';
import { monthCells, toDateKey } from '../domain/calendar';
import { DaySheet, type DayActions } from './DaySheet';
import { NAMES } from '../i18n/dates';
import { ChevronLeft, ChevronRight, EditIcon, ShiftIcon } from '../components/icons';
import { MonthPicker } from './MonthPicker';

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
  const percent = (i: number) => (100 * i / colors.length).toFixed(2);
  const stops = colors.map((color, i) => `${color} ${percent(i)}%, ${color} ${percent(i + 1)}%`);
  return `linear-gradient(90deg, ${stops.join(', ')})`;
}

type Notes = AppData['notes'][string];
type Types = AppData['shiftTypes'];

function NoteBadges({ notes }: { notes: Notes }) {
  const size = [9.5, 8.5, 7.8, 7.2][notes.length - 1] ?? 6.6;
  const fontSize = `calc(${size}px * var(--fs-mult, 1))`;
  const lines = notes.length === 1 ? 3 : notes.length === 2 ? 2 : 1;
  return (
    <div className="day-notes-wrap">
      {notes.slice(0, 5).map((note) => {
        const text = note.text.trim();
        return <div key={note.id} className="day-note-badge" title={text} style={{ fontSize, WebkitLineClamp: lines }}>
          {text.replace(/\s*&\s*/g, '/').replace(/\s+y\s+/gi, '/').replace(/\s+and\s+/gi, '/')}
        </div>;
      })}
      {notes.length > 5 && <div className="day-note-badge" style={{ fontSize }}>+{notes.length - 5}</div>}
    </div>
  );
}

function EventBars({ types, notes }: { types: Types; notes: Notes }) {
  const count = types.length + notes.length;
  return (
    <div className="event-bars-wrap">
      {types.slice(0, 5).map((type) => (
        <div key={type.id} className="event-bar" style={{ background: type.color, color: isLight(type.color) ? '#14161F' : '#FFFFFF' }}>
          {/(&|\by\b|\band\b)/i.test(type.name) ? abbreviation(type.name) : type.name}
        </div>
      ))}
      {notes.slice(0, Math.max(0, 5 - types.length)).map((note) => (
        <div key={note.id} className="event-bar note-bar">{note.text.trim()}</div>
      ))}
      {count > 5 && <div className="event-bar-more">+{count - 5}</div>}
    </div>
  );
}

interface PaintProps {
  language: 'en' | 'es';
  // null means off, an empty selection keeps the paint strip open.
  paint: string[] | null;
  setPaint: (ids: string[] | null) => void;
}

function PaintBar({ language, paint, setPaint, types }: PaintProps & { types: Types }) {
  const es = language === 'es';
  const label = <><EditIcon />{es ? 'Pintar' : 'Paint'}</>;
  return (
    <div className={paint ? 'paint-bar active' : 'paint-bar'}>
      <div className={paint ? 'paint-bar-row is-active' : 'paint-bar-row'}>
        {paint ? <>
          <span className="paint-status">{label}</span>
          <button className="paint-toggle" onClick={() => setPaint(null)}>{es ? 'Listo' : 'Done'}</button>
        </> : <button className="paint-toggle" onClick={() => setPaint([])}>{label}</button>}
      </div>
      {paint && <div className="paint-strip">
        <div className="paint-hint">{es ? 'Toca uno o varios turnos y luego toca los días para aplicarlos todos a la vez' : 'Tap one or more shifts, then tap days to paint them all at once'}</div>
        {types.length ? <div className="paint-chip-row">
          {types.map(({ id, color, icon, name }) => {
            const selected = paint.includes(id);
            return <button key={id} className={selected ? 'paint-chip selected' : 'paint-chip'} style={{ color }}
              onClick={() => setPaint(selected ? paint.filter((other) => other !== id) : [...paint, id])}>
              <span style={{ color }}><ShiftIcon name={icon} /></span>{name}
            </button>;
          })}
        </div> : <div className="paint-hint">{es ? 'Aún no hay tipos de turno' : 'No shift types yet'}</div>}
      </div>}
    </div>
  );
}

interface Props extends DayActions, PaintProps {
  data: AppData;
  cursor: Date;
  setCursor: (date: Date) => void;
  onSave: (changes: Partial<AppData>) => void;
}

export function MonthView({ data, language, cursor, setCursor, paint, setPaint, onSave, ...actions }: Props) {
  const [openDate, setOpenDate] = useState('');
  const [picker, setPicker] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const wheelLock = useRef(0);
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const months = NAMES[language].months.split(',');
  const cells = monthCells(year, month);
  const today = toDateKey(new Date());
  const byId = new Map(data.shiftTypes.map((type) => [type.id, type]));
  const move = (step: number) => setCursor(new Date(year, month + step, 1));

  useEffect(() => {
    const element = area.current!;
    let start: Touch | undefined;
    function begin(event: TouchEvent) {
      if (event.touches.length === 1) start = event.touches[0];
    }
    function end(event: TouchEvent) {
      if (!start) return;
      const touch = event.changedTouches[0];
      const step = swipeStep(touch.clientX - start.clientX, touch.clientY - start.clientY);
      start = undefined;
      if (step) {
        event.preventDefault();
        setCursor(new Date(year, month + step, 1));
      }
    }
    element.addEventListener('touchstart', begin, { passive: true });
    element.addEventListener('touchend', end, { passive: false });
    return () => {
      element.removeEventListener('touchstart', begin);
      element.removeEventListener('touchend', end);
    };
  }, [year, month, setCursor]);

  function selectDay(key: string) {
    const ids = paint?.filter((id) => byId.has(id));
    if (!ids?.length) return setOpenDate(key);
    onSave({ shifts: paintDay(data.shifts, key, ids, () => crypto.randomUUID()) });
  }

  return (
    <>
      <div className="dateflip">
        <button className="icon-btn" aria-label="Previous month" onClick={() => move(-1)}><ChevronLeft /></button>
        <div style={{ textAlign: 'center' }}>
          <h2 className="date-heading" style={{ fontSize: 'calc(13px * var(--fs-mult, 1))', cursor: 'pointer' }}
            onClick={() => setPicker(true)}>{months[month]} {year}</h2>
        </div>
        <button className="icon-btn" aria-label="Next month" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <div className="month-swipe-area" id="monthSwipeArea" ref={area}
        style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0 }}
        onWheel={({ deltaX, deltaY }) => {
          if (Math.abs(deltaX) <= Math.max(24, Math.abs(deltaY)) || performance.now() < wheelLock.current) return;
          wheelLock.current = performance.now() + 420;
          move(Math.sign(deltaX));
        }}>
        <div className="month-grid-head">
          {NAMES[language].days.split(',').map((day) => <div key={day}>{day}</div>)}
        </div>
        <div className="month-grid" style={{ gridTemplateRows: `repeat(${cells.length / 7}, 1fr)` }}>
          {cells.map(({ date, key, outside }) => {
            const ids = new Set((data.shifts[key] ?? []).map((entry) => entry.typeId));
            const types = [...ids].map((id) => byId.get(id)).filter((type) => type !== undefined);
            const notes = data.notes[key] ?? [];
            const common = [outside && 'outside', key === today && 'today'];
            if (data.settings.calendarStyle === 'bars') {
              return <button key={key} className={['day-cell-bars', ...common].filter(Boolean).join(' ')} onClick={() => selectDay(key)}>
                <span className="dnum-bars">{date.getDate()}</span>
                <EventBars types={types} notes={notes} />
              </button>;
            }
            const colors = [...new Set(types.map((type) => type.color).filter(Boolean))];
            const classes = ['day-cell', ...common, colors.length && 'painted', colors.length > 1 && 'multi-shift',
              notes.length && 'has-note', colors[0] && isLight(colors[0]) && 'note-on-light'];
            const label = types.slice(0, 2).map((type) => abbreviation(type.name)).join('/')
              + (types.length > 2 ? `+${types.length - 2}` : '');
            return <button key={key} onClick={() => selectDay(key)} className={classes.filter(Boolean).join(' ')}
              style={{ background: background(colors) }}>
              <span className="dnum">{date.getDate()}</span>
              {notes.length > 0 && <NoteBadges notes={notes} />}
              {label && <span className="dtype">{label}</span>}
            </button>;
          })}
        </div>
      </div>
      <PaintBar types={data.shiftTypes} language={language} paint={paint} setPaint={setPaint} />
      {picker && <MonthPicker cursor={cursor} months={months} onPick={setCursor} onClose={() => setPicker(false)} />}
      {openDate && <DaySheet data={data} language={language} date={openDate} onSave={onSave} onClose={() => setOpenDate('')} {...actions} />}
    </>
  );
}
