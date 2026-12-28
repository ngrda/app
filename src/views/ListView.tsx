import { Fragment, useRef, useState } from 'react';
import { BlankCalendarIcon } from '../components/icons';
import type { AppData } from '../domain/appData';
import { toDateKey } from '../domain/calendar';
import { remove, upsert } from '../domain/edit';
import { listGroups } from '../domain/list';
import type { ShiftEntry } from '../domain/shiftMath';
import { DAY } from '../i18n/day';
import type { Editing } from './AddView';
import { AgendaList } from './AgendaList';
import { ShiftEditor } from './ShiftEditor';

interface Props {
  data: AppData;
  language: 'en' | 'es';
  query: string;
  showPast: boolean;
  onQuery: (query: string) => void;
  onTogglePast: () => void;
  onSave: (changes: Partial<AppData>) => boolean;
  onEdit: (editing: Editing) => void;
  onDay: (date: string) => void;
  onToast: (message: string) => void;
}

export function ListView({ data, language, query, showPast, onQuery, onTogglePast, onSave, onEdit, onDay, onToast }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<{ date: string; entry: ShiftEntry } | null>(null);
  const es = language === 'es';
  const t = DAY[language];
  const today = toDateKey(new Date());
  const { hasContent, results } = listGroups(data, query);
  const past = results.filter(({ date }) => date < today);
  const visible = showPast ? past.reverse() : results.filter(({ date }) => date >= today);
  const formatter = new Intl.DateTimeFormat(language, { weekday: 'long', month: 'long', day: 'numeric' });

  function deleteShift(date: string, id: string) {
    if (!onSave({ shifts: remove(data.shifts, date, id) })) return;
    setEditing(null);
    onToast(t.toast_shift_removed);
  }

  function saveShift(updated: ShiftEntry) {
    if (!editing || !onSave({ shifts: upsert(data.shifts, editing.date, updated) })) return;
    setEditing(null);
    const type = data.shiftTypes.find((item) => item.id === updated.typeId);
    onToast(type?.isWork && (!type.start || !type.end)
      ? t.toast_no_times.replace('{name}', () => type.name)
      : t.toast_shift_updated);
  }

  return (
    <>
      <div className="section-title" style={{ marginTop: 0 }}>{es ? 'Lista' : 'List'}</div>
      {hasContent && (
        <div style={{ marginBottom: 14, position: 'relative' }}>
          <input type="text" id="listSearchInput" ref={input} placeholder={es ? 'Buscar…' : 'Search…'}
            value={query} onChange={(event) => onQuery(event.target.value)} style={{ paddingRight: 32 }} />
          {query && <button onClick={() => { onQuery(''); input.current?.focus(); }} style={{
            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none',
            border: 'none', color: 'var(--text-muted)', fontSize: 16, cursor: 'pointer', padding: 0, lineHeight: 1,
          }}>✕</button>}
        </div>
      )}
      {!results.length ? (
        <div className="empty-state">
          <BlankCalendarIcon />
          <div className="title">{hasContent ? (es ? 'No se encontraron resultados' : 'No matching results') : t.nothing_scheduled}</div>
          {!hasContent && <div>{t.nothing_scheduled_sub}</div>}
        </div>
      ) : showPast ? <>
        <div className="row-between" style={{ marginTop: 0, cursor: 'pointer', opacity: .65 }} onClick={onTogglePast}>
          <div className="section-title" style={{ margin: 0 }}>{`${es ? 'Pasados' : 'Past'} · ${past.length}`}</div>
          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>▲</span>
        </div>
        {!past.length && <div className="empty-state"><BlankCalendarIcon /><div className="title">{t.nothing_scheduled}</div></div>}
      </> : past.length > 0 && (
        <div className="row-between" onClick={onTogglePast} style={{
          padding: '9px 12px', marginBottom: 2, cursor: 'pointer', opacity: .65, border: '1px dashed var(--border)', borderRadius: 12,
        }}>
          <span style={{ fontSize: 'calc(12px * var(--fs-mult, 1))', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em' }}>
            {`${past.length} ${es ? 'pasados' : 'past'}`}
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>▾</span>
        </div>
      )}
      {visible.map(({ date, entries, notes }) => {
        const label = formatter.format(new Date(`${date}T00:00`));
        return (
          <Fragment key={date}>
            <div className="section-title" style={{ marginTop: 22, cursor: 'pointer' }} onClick={() => onDay(date)}>
              {(date === today ? t.today + ' · ' : '') + label.charAt(0).toUpperCase() + label.slice(1)}
            </div>
            <AgendaList data={data} language={language} day={date} entries={entries} notes={notes}
              onEditShift={(entry) => setEditing({ date, entry })} onDeleteShift={(id) => deleteShift(date, id)}
              onEditNote={(id) => onEdit({ kind: 'note', date, id })} onSave={onSave} onToast={onToast} />
          </Fragment>
        );
      })}
      {editing && <ShiftEditor entry={editing.entry} date={new Date(`${editing.date}T00:00`)} language={language}
        types={data.shiftTypes} onSave={saveShift} onRemove={() => deleteShift(editing.date, editing.entry.id)}
        onClose={() => setEditing(null)} />}
    </>
  );
}
