import { useState } from 'react';
import type { AppData } from '../data/storage';
import { toDateKey } from '../domain/calendar';
import { remove } from '../domain/edit';
import { listDates } from '../domain/list';
import type { Editing } from './AddView';

interface Props {
  data: AppData;
  language: 'en' | 'es';
  onSave: (changes: Partial<AppData>) => void;
  onEdit: (editing: Editing) => void;
}

export function ListView({ data, language, onSave, onEdit }: Props) {
  const [query, setQuery] = useState('');
  const [showPast, setShowPast] = useState(false);
  const es = language === 'es';
  const today = toDateKey(new Date());
  const dates = listDates(data, query);
  const past = dates.filter((date) => date < today);
  const visible = showPast || query ? dates : dates.filter((date) => date >= today);
  const format = (date: string) =>
    new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${date}T00:00`));

  const actions = (kind: Editing['kind'], date: string, id: string) => (
    <>
      <button className="icon-btn" aria-label={es ? 'Editar' : 'Edit'} onClick={() => onEdit({ kind, date, id })}>✎</button>
      <button className="icon-btn" aria-label={es ? 'Borrar' : 'Delete'} onClick={() => {
        if (!window.confirm(es ? '¿Borrar?' : 'Delete?')) return;
        onSave(kind === 'shift' ? { shifts: remove(data.shifts, date, id) } : { notes: remove(data.notes, date, id) });
      }}>✕</button>
    </>
  );

  return (
    <>
      <input type="text" value={query} onChange={(event) => setQuery(event.target.value)}
        placeholder={es ? 'Buscar…' : 'Search…'} aria-label={es ? 'Buscar' : 'Search'} />
      {past.length > 0 && !query && (
        <button className="section-title" onClick={() => setShowPast(!showPast)}>
          {es ? 'Anteriores' : 'Past'} ({past.length}) {showPast ? '▴' : '▾'}
        </button>
      )}
      {visible.length === 0 && <div className="empty-state"><div className="title">{es ? 'No hay nada' : 'Nothing here'}</div></div>}
      {visible.map((date) => (
        <section key={date}>
          <div className="section-title">{format(date)}</div>
          <div className="agenda-list">
            {(data.shifts[date] ?? []).map((entry) => (
              <div key={entry.id} className="agenda-item">
                <div className="agenda-body">
                  <div className="agenda-name">{data.shiftTypes.find((type) => type.id === entry.typeId)?.name ?? '?'}</div>
                </div>
                {actions('shift', date, entry.id)}
              </div>
            ))}
            {(data.notes[date] ?? []).map((note) => (
              <div key={note.id} className="agenda-item note-item">
                <div className="agenda-body"><div className="agenda-name">{note.text}</div></div>
                {actions('note', date, note.id)}
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
