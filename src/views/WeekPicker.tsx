import { useState } from 'react';
import { ChevronLeft, ChevronRight } from '../components/icons';
import { Sheet } from '../components/Sheet';
import { monthCells, toDateKey } from '../domain/calendar';
import { weekDays } from '../domain/week';
import { NAMES } from '../i18n/dates';

interface Props {
  cursor: Date;
  language: 'en' | 'es';
  onPick: (date: Date) => void;
  onClose: () => void;
}

export function WeekPicker({ cursor, language, onPick, onClose }: Props) {
  const [page, setPage] = useState(cursor);
  const year = page.getFullYear();
  const month = page.getMonth();
  const cells = monthCells(year, month);
  const today = toDateKey(new Date());
  const selected = weekDays(cursor)[0].key;
  const move = (step: number) => setPage(new Date(year, month + step, 1));

  function pick(monday: Date) {
    onPick(monday);
    onClose();
  }

  return (
    <Sheet language={language} title={language === 'es' ? 'Seleccionar semana' : 'Choose week'} onClose={onClose}>
      <div className="dateflip" style={{ marginBottom: 10 }}>
        <button aria-label={language === 'es' ? 'Mes anterior' : 'Previous month'} className="icon-btn" onClick={() => move(-1)}><ChevronLeft /></button>
        <h2 className="date-heading" style={{ fontSize: 'calc(17px * var(--fs-mult, 1))' }}>
          {NAMES[language].months.split(',')[month]} {year}
        </h2>
        <button aria-label={language === 'es' ? 'Mes siguiente' : 'Next month'} className="icon-btn" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <div className="month-grid-head">
        {NAMES[language].days.split(',').map((day) => <div key={day}>{day}</div>)}
      </div>
      <div className="week-pick-grid">
        {Array.from({ length: cells.length / 7 }, (_, row) => {
          const week = cells.slice(row * 7, row * 7 + 7);
          const monday = week[0];
          return (
            <button key={monday.key} className={monday.key === selected ? 'week-pick-row selected' : 'week-pick-row'}
              onClick={() => pick(monday.date)}>
              {week.map(({ date, key, outside }) => (
                <span key={key} className={['week-pick-cell', outside && 'outside', key === today && 'is-today'].filter(Boolean).join(' ')}>
                  {date.getDate()}
                </span>
              ))}
            </button>
          );
        })}
      </div>
      <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => pick(weekDays(new Date())[0].date)}>
        {language === 'es' ? 'Esta semana' : 'This Week'}
      </button>
    </Sheet>
  );
}
