import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { ShiftIcon, TrashIcon } from '../components/icons';
import type { AppData } from '../domain/appData';
import type { ShiftEntry } from '../domain/shiftMath';
import { DAY } from '../i18n/day';

interface Props {
  entry: ShiftEntry;
  date: Date;
  language: 'es' | 'en';
  types: AppData['shiftTypes'];
  onSave: (updated: ShiftEntry) => void;
  onRemove: () => void;
  onClose: () => void;
}

export function ShiftEditor({ entry, date, language, types, onSave, onRemove, onClose }: Props) {
  const [selected, setSelected] = useState(entry.typeId);
  const [notes, setNotes] = useState(entry.notes ?? '');
  const t = DAY[language];
  const label = new Intl.DateTimeFormat(language, { weekday: 'long', month: 'long', day: 'numeric' }).format(date);
  return (
    <Sheet language={language} key={selected} title={t.edit_shift} onClose={onClose}>
      <h2>{t.edit_shift}</h2>
      <div className="field">
        <label>{t.date_label}</label>
        <div className="card flat" style={{ padding: '11px 14px', fontWeight: 700 }}>{label.charAt(0).toUpperCase() + label.slice(1)}</div>
      </div>
      <div className="field">
        <label>{t.shift_type_label}</label>
        <div className="type-grid">
          {types.map(({ id, color, icon, name }) => (
            <button key={id} className={id === selected ? 'type-chip selected' : 'type-chip'} style={{ color }} onClick={() => setSelected(id)}>
              <span style={{ color }}><ShiftIcon name={icon} /></span>{name}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <label>{t.notes_label}</label>
        <textarea id="shiftNotesInput" placeholder={t.notes_placeholder} value={notes} onChange={(event) => setNotes(event.target.value)} />
      </div>
      <button className="btn btn-primary" onClick={() => onSave({ ...entry, typeId: selected, notes: notes.trim() })}>{t.save_shift}</button>
      <button className="btn btn-danger" style={{ marginTop: 10 }} onClick={onRemove}><TrashIcon />{t.remove_shift}</button>
    </Sheet>
  );
}
