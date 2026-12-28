import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { ChevronLeft, ChevronRight } from '../components/icons';

interface Props {
  language: 'en' | 'es';
  cursor: Date;
  months: string[];
  onPick: (date: Date) => void;
  onClose: () => void;
}

export function MonthPicker({ language, cursor, months, onPick, onClose }: Props) {
  const [year, setYear] = useState(cursor.getFullYear());
  const today = new Date();
  return (
    <Sheet language={language} title={language === 'es' ? 'Seleccionar mes' : 'Choose month'} onClose={onClose}>
      <div className="dateflip" style={{ marginBottom: 14 }}>
        <button aria-label={language === 'es' ? 'Año anterior' : 'Previous year'} className="icon-btn" onClick={() => setYear(year - 1)}><ChevronLeft /></button>
        <h2 className="date-heading">{year}</h2>
        <button aria-label={language === 'es' ? 'Año siguiente' : 'Next year'} className="icon-btn" onClick={() => setYear(year + 1)}><ChevronRight /></button>
      </div>
      <div className="month-pick-grid">
        {months.map((name, month) => {
          const selected = year === cursor.getFullYear() && month === cursor.getMonth();
          const current = year === today.getFullYear() && month === today.getMonth();
          return <button key={name}
            className={['month-pick-btn', selected && 'selected', current && 'is-today'].filter(Boolean).join(' ')}
            onClick={() => { onPick(new Date(year, month, 1)); onClose(); }}>{name}</button>;
        })}
      </div>
    </Sheet>
  );
}
