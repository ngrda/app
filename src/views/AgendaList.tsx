import type { CSSProperties } from 'react';
import { EditIcon, NoteIcon, ReminderIcon, ShiftIcon, TrashIcon } from '../components/icons';
import type { AppData } from '../domain/appData';
import { textColor } from '../domain/colors';
import { remove } from '../domain/edit';
import type { ShiftEntry } from '../domain/shiftMath';
import { formatLeadTime } from '../domain/timeline';
import { DAY } from '../i18n/day';

interface Props {
  data: AppData;
  language: 'en' | 'es';
  day: string;
  entries: ShiftEntry[];
  notes: AppData['notes'][string];
  onEditShift: (entry: ShiftEntry) => void;
  onDeleteShift: (id: string) => void;
  onEditNote: (id: string) => void;
  onSave: (changes: Partial<AppData>) => boolean;
  onToast: (message: string) => void;
}

export function AgendaList({ data, language, day, entries, notes, onEditShift, onDeleteShift, onEditNote, onSave, onToast }: Props) {
  const byId = new Map(data.shiftTypes.map((type) => [type.id, type]));
  const t = DAY[language];
  return (
    <div className="agenda-list">
      {entries.map((entry) => {
        const type = byId.get(entry.typeId);
        return (
          <div key={entry.id} className="agenda-item" style={type ? { '--stripe': type.color } as CSSProperties : undefined}>
            {type && <div className="agenda-icon" style={{ background: type.color, color: textColor(type.color) }}>
              <ShiftIcon name={type.icon} />
            </div>}
            <div className="agenda-body">
              {type ? <>
                <div className="agenda-title-row"><div className="agenda-name">{type.name}</div></div>
                {entry.notes && <div className="agenda-notes">{entry.notes}</div>}
              </> : <div className="agenda-name">{t.unknown_type}</div>}
            </div>
            <div className="agenda-actions">
              {type && <button aria-label={language === 'es' ? 'Editar' : 'Edit'} onClick={() => onEditShift(entry)}><EditIcon /></button>}
              <button aria-label={language === 'es' ? 'Eliminar' : 'Delete'} onClick={() => onDeleteShift(entry.id)}><TrashIcon /></button>
            </div>
          </div>
        );
      })}
      {notes.map((note) => (
        <div key={note.id} className="agenda-item note-item">
          <div className="agenda-icon"><NoteIcon /></div>
          <div className="agenda-body">
            <div className="agenda-title-row">
              <div className="agenda-name">{t.note_label}</div>
              {note.notify && <span className="mono" style={{
                display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--accent)',
                fontSize: 'calc(11px * var(--fs-mult, 1))', marginLeft: 8,
              }}><ReminderIcon />{formatLeadTime(note.notifyHours)}</span>}
            </div>
            <div className="agenda-notes">{note.text}</div>
          </div>
          <div className="agenda-actions">
            <button aria-label={language === 'es' ? 'Editar nota' : 'Edit note'} onClick={() => onEditNote(note.id)}><EditIcon /></button>
            <button aria-label={language === 'es' ? 'Eliminar nota' : 'Delete note'} onClick={() => {
              if (onSave({ notes: remove(data.notes, day, note.id) })) onToast(t.toast_note_removed);
            }}><TrashIcon /></button>
          </div>
        </div>
      ))}
    </div>
  );
}
