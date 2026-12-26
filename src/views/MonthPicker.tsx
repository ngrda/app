import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, CloseIcon } from '../components/icons';

interface Props {
  cursor: Date;
  months: string[];
  onPick: (date: Date) => void;
  onClose: () => void;
}

export function MonthPicker({ cursor, months, onPick, onClose }: Props) {
  const [year, setYear] = useState(cursor.getFullYear());
  const today = new Date();
  const sheet = useRef<HTMLDivElement>(null);
  const drag = useRef({ start: 0, distance: 0, active: false });

  function release() {
    if (!drag.current.active || !sheet.current) return;
    drag.current.active = false;
    sheet.current.style.transition = '';
    if (drag.current.distance > 80) {
      sheet.current.style.transform = 'translateY(100%)';
      window.setTimeout(onClose, 160);
    } else {
      sheet.current.style.transform = '';
    }
  }

  return createPortal(
    <div key={year} className="overlay" onClick={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div className="sheet-wrap">
        <button className="sheet-close" aria-label="Close" onClick={onClose}><CloseIcon /></button>
        <div className="sheet" ref={sheet}>
          <div className="sheet-handle"
            onPointerDown={(event) => {
              drag.current = { active: true, start: event.clientY, distance: 0 };
              event.currentTarget.setPointerCapture(event.pointerId);
              sheet.current!.style.transition = 'none';
            }}
            onPointerMove={(event) => {
              if (!drag.current.active) return;
              drag.current.distance = Math.max(0, event.clientY - drag.current.start);
              sheet.current!.style.transform = `translateY(${drag.current.distance}px)`;
              if (drag.current.distance > 4) event.preventDefault();
            }}
            onPointerUp={release} onPointerCancel={release}
            onClick={() => { if (drag.current.distance < 4) onClose(); }}
          />
          <div className="dateflip" style={{ marginBottom: 14 }}>
            <button className="icon-btn" onClick={() => setYear(year - 1)}><ChevronLeft /></button>
            <h2 className="date-heading">{year}</h2>
            <button className="icon-btn" onClick={() => setYear(year + 1)}><ChevronRight /></button>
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
        </div>
      </div>
    </div>,
    document.getElementById('modal-root')!,
  );
}
