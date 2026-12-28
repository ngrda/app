import { useState } from 'react';
import { ChevronLeft, ChevronRight } from '../components/icons';
import { Sheet } from '../components/Sheet';
import { monthCells, toDateKey } from '../domain/calendar';
import { NAMES } from '../i18n/dates';
import { DAY } from '../i18n/day';

interface Props {
  date: Date;
  language: 'en' | 'es';
  onPick: (key: string) => void;
  onClose: () => void;
}

export function DayPicker({ date, language, onPick, onClose }: Props) {
  const [page, setPage] = useState(date);
  const year = page.getFullYear();
  const month = page.getMonth();
  const today = toDateKey(new Date());
  const selected = toDateKey(date);
  const move = (step: number) => setPage(new Date(year, month + step, 1));
  function pick(key: string) {
    onPick(key);
    onClose();
  }

  return (
    <Sheet key={`${year}-${month}`} onClose={onClose}>
      <div className="dateflip" style={{ marginBottom: 10 }}>
        <button className="icon-btn" onClick={() => move(-1)}><ChevronLeft /></button>
        <h2 className="date-heading" style={{ fontSize: 'calc(17px * var(--fs-mult, 1))' }}>
          {NAMES[language].months.split(',')[month]} {year}
        </h2>
        <button className="icon-btn" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <div className="month-grid-head">
        {NAMES[language].days.split(',').map((day) => <div key={day}>{day}</div>)}
      </div>
      <div className="day-pick-grid">
        {monthCells(year, month).map(({ date: day, key, outside }) => (
          <button key={key} onClick={() => pick(key)}
            className={['day-pick-cell', outside && 'outside', key === selected && 'selected', key === today && 'is-today'].filter(Boolean).join(' ')}>
            {day.getDate()}
          </button>
        ))}
      </div>
      <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => pick(today)}>{DAY[language].today}</button>
    </Sheet>
  );
}
