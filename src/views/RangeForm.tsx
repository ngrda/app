import { newId } from '../domain/newId';
import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import type { AppData } from '../domain/appData';
import { assignRange, datesBetween, rangeError } from '../domain/bulk';
import { toDateKey } from '../domain/calendar';
import { SHIFT_TYPES } from '../i18n/shiftTypes';

interface Props {
  shifts: AppData['shifts'];
  language: 'en' | 'es';
  type: AppData['shiftTypes'][number];
  onSave: (changes: Partial<AppData>) => boolean;
  onCancel: () => void;
  onClose: () => void;
  onToast: (message: string) => void;
}

export function RangeForm({ shifts, language, type, onSave, onCancel, onClose, onToast }: Props) {
  const t = SHIFT_TYPES[language];
  const [from, setFrom] = useState(() => toDateKey(new Date()));
  const [to, setTo] = useState(from);
  const [replace, setReplace] = useState(true);
  const title = `${t.assign_prefix} "${type.name}"`;

  function apply() {
    const error = rangeError(from, to);
    if (error) return onToast(t[error]);
    const dates = datesBetween(from, to);
    const taken = dates.filter((date) => shifts[date]?.length).length;
    if (replace && taken && !window.confirm(t.confirm_range_replace.replace('{n}', String(taken)))) return;
    if (!onSave({ shifts: assignRange(shifts, dates, type.id, replace, newId) })) return;
    onClose();
    onToast(type.isWork && (!type.start || !type.end)
      ? t.toast_no_times.replace('{name}', () => type.name)
      : t.toast_applied_days.replace('{n}', String(dates.length)).replace('{s}', dates.length === 1 ? '' : 's'));
  }

  return (
    <Sheet language={language} title={title} onClose={onClose}>
      <h2>{title}</h2>
      <div className="field two-col">
        <div><label>{t.from_label}</label><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label>{t.to_label}</label><input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
      </div>
      <div className="field">
        <div className="checkbox-row">
          <input type="checkbox" id="rangeReplace" checked={replace} onChange={(e) => setReplace(e.target.checked)} />
          <label htmlFor="rangeReplace">{t.replace_existing}</label>
        </div>
        <div className="field-hint">{t.applies_hint.replace('{n}', () => type.name)}</div>
      </div>
      <button className="btn btn-primary" onClick={apply}>{t.apply_to_range}</button>
      <button className="btn btn-ghost" style={{ marginTop: 10 }} onClick={onCancel}>{t.cancel}</button>
    </Sheet>
  );
}
