import type { AppData } from '../data/storage';
import { remove, upsert } from '../domain/edit';
import type { Editing } from './AddView';

export interface DayActions {
  onEdit: (editing: Editing) => void;
  onNote: (date: string) => void;
  onDay: (date: string) => void;
}

interface Props extends DayActions {
  data: AppData;
  language: 'en' | 'es';
  date: string;
  onSave: (changes: Partial<AppData>) => void;
  onClose: () => void;
}

export function DaySheet({ data, language, date, onSave, onClose, onEdit, onNote, onDay }: Props) {
  const es = language === 'es';
  const title = new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${date}T00:00`));

  const item = (kind: Editing['kind'], id: string, label: string) => (
    <div key={id} className={kind === 'note' ? 'agenda-item note-item' : 'agenda-item'}>
      <div className="agenda-body"><div className="agenda-name">{label}</div></div>
      <button className="icon-btn" aria-label={es ? 'Editar' : 'Edit'} onClick={() => onEdit({ kind, date, id })}>✎</button>
      <button className="icon-btn" aria-label={es ? 'Borrar' : 'Delete'} onClick={() => {
        if (!window.confirm(es ? '¿Borrar?' : 'Delete?')) return;
        onSave(kind === 'shift' ? { shifts: remove(data.shifts, date, id) } : { notes: remove(data.notes, date, id) });
      }}>✕</button>
    </div>
  );

  return (
    <div className="overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet-wrap">
        <button className="sheet-close" aria-label={es ? 'Cerrar' : 'Close'} onClick={onClose}>✕</button>
        <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
          <div className="sheet-handle" onClick={onClose} />
          <h2>{title}</h2>
          <div className="agenda-list">
            {(data.shifts[date] ?? []).map((entry) =>
              item('shift', entry.id, data.shiftTypes.find((type) => type.id === entry.typeId)?.name ?? '?'))}
            {(data.notes[date] ?? []).map((note) => item('note', note.id, note.text))}
          </div>
          <div className="section-title">{es ? 'Añadir turno' : 'Add shift'}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {data.shiftTypes.map((type) => (
              <button key={type.id} className="week-chip" style={{ border: 'none', background: type.color }}
                onClick={() => { onSave({ shifts: upsert(data.shifts, date, { id: crypto.randomUUID(), typeId: type.id }) }); onClose(); }}>
                {type.name}
              </button>
            ))}
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            <button className="btn" onClick={() => onNote(date)}>{es ? 'Añadir nota' : 'Add note'}</button>
            <button className="btn btn-primary" onClick={() => onDay(date)}>{es ? 'Ver día completo' : 'Open full day'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
