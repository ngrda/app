import { useState } from 'react';
import type { AppData } from '../data/storage';
import { toDateKey } from '../domain/calendar';
import { upsert } from '../domain/edit';

export interface Editing { kind: 'shift' | 'note'; date: string; id: string }

interface Props {
  data: AppData;
  language: 'en' | 'es';
  editing: Editing | null;
  start?: string;
  onSave: (changes: Partial<AppData>) => void;
}

export function AddView({ data, language, editing, start, onSave }: Props) {
  const es = language === 'es';
  const entry = editing?.kind === 'shift' ? data.shifts[editing.date]?.find((item) => item.id === editing.id) : undefined;
  const note = editing?.kind === 'note' ? data.notes[editing.date]?.find((item) => item.id === editing.id) : undefined;
  const [mode, setMode] = useState(editing?.kind ?? (start ? 'note' : 'shift'));
  const [date, setDate] = useState(editing?.date ?? start ?? toDateKey(new Date()));
  const [typeId, setTypeId] = useState(entry?.typeId ?? '');
  const [text, setText] = useState(note?.text ?? '');
  const [time, setTime] = useState(note?.time ?? '');
  const [notify, setNotify] = useState(note?.notify ?? false);
  const [hours, setHours] = useState(note?.notifyHours ?? 1);
  const ready = date && (mode === 'shift' ? typeId : text.trim()) && (mode === 'shift' || !notify || time);

  function save() {
    const id = editing?.id ?? crypto.randomUUID();
    if (mode === 'shift') {
      onSave({ shifts: upsert(data.shifts, date, { ...entry, id, typeId }, editing?.date) });
    } else {
      onSave({ notes: upsert(data.notes, date, { id, text: text.trim(), time, notify, notifyHours: hours }, editing?.date) });
    }
  }

  return (
    <div className="addview">
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label={es ? 'Fecha' : 'Date'} />
      {!editing && (
        <div className="modeToggle" style={{ marginTop: 12 }}>
          <button className={mode === 'shift' ? 'active' : ''} onClick={() => setMode('shift')}>{es ? 'Turno' : 'Shift'}</button>
          <button className={mode === 'note' ? 'active' : ''} onClick={() => setMode('note')}>{es ? 'Nota' : 'Note'}</button>
        </div>
      )}
      {mode === 'shift' ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '12px 0' }}>
          {data.shiftTypes.map((type) => (
            <button key={type.id} className="week-chip" aria-pressed={type.id === typeId} onClick={() => setTypeId(type.id)}
              style={{ border: 'none', background: type.color, opacity: type.id === typeId ? 1 : 0.45 }}>
              {type.name}
            </button>
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10, margin: '12px 0' }}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={es ? 'Escribe la nota' : 'Write the note'} />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label={es ? 'Hora' : 'Time'} />
          <label><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> {es ? 'Avisarme antes' : 'Remind me before'}</label>
          {notify && (
            <label>{es ? 'Horas de antelación' : 'Hours before'}
              <input type="number" min="0.25" step="0.25" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
            </label>
          )}
        </div>
      )}
      <button className="btn btn-primary" disabled={!ready} onClick={save}>
        {editing ? (es ? 'Guardar cambios' : 'Save changes') : es ? 'Añadir' : 'Add'}
      </button>
    </div>
  );
}
