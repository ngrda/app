import { useState } from 'react';
import type { AppData } from '../data/storage';
import { assignRange, datesBetween } from '../domain/bulk';
import { toDateKey } from '../domain/calendar';

interface Props {
  data: AppData;
  language: 'en' | 'es';
  typeId: string;
  onSave: (changes: Partial<AppData>) => void;
  onClose: () => void;
}

export function RangeForm({ data, language, typeId, onSave, onClose }: Props) {
  const es = language === 'es';
  const [from, setFrom] = useState(() => toDateKey(new Date()));
  const [to, setTo] = useState(from);
  const [replace, setReplace] = useState(true);
  const dates = from && to ? datesBetween(from, to) : [];
  const tooLong = dates.length > 366;

  function apply() {
    const taken = dates.filter((date) => data.shifts[date]?.length).length;
    const question = es ? `${taken} días ya tienen turnos. ¿Reemplazarlos?` : `${taken} days already have shifts. Replace them?`;
    if (replace && taken && !window.confirm(question)) return;
    onSave({ shifts: assignRange(data.shifts, dates, typeId, replace, () => crypto.randomUUID()) });
    onClose();
  }

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <label>{es ? 'Desde' : 'From'}<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
      <label>{es ? 'Hasta' : 'To'}<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      <label><input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} /> {es ? 'Reemplazar turnos existentes' : 'Replace existing shifts'}</label>
      {tooLong && <p role="alert">{es ? 'Máximo un año' : 'One year at most'}</p>}
      <button className="btn btn-primary" disabled={dates.length === 0 || tooLong} onClick={apply}>{es ? 'Aplicar' : 'Apply'}</button>
      <button className="btn" onClick={onClose}>{es ? 'Cancelar' : 'Cancel'}</button>
    </div>
  );
}
