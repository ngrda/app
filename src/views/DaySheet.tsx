import type { UpdateAppData } from '../useAppData';
import { newId } from '../domain/newId';
import { ShiftIcon } from '../components/icons';
import { NoteForm } from './NoteForm';
import { Sheet } from '../components/Sheet';
import type { AppData } from '../domain/appData';
import { remove, upsert } from '../domain/edit';
import { isLight } from '../domain/shiftColor';
import { DAY_SHEET } from '../i18n/daySheet';
import type { Editing } from './AddView';

export interface DayActions {
  onEdit: (editing: Editing) => void;
  onToast: (message: string) => void;
  onDay: (date: string) => void;
}

interface Props extends DayActions {
  data: AppData;
  language: 'en' | 'es';
  date: string;
  onSave: UpdateAppData;
  onClose: () => void;
}

export function DaySheet({ data, language, date, onSave, onClose, onEdit, onToast, onDay }: Props) {
  const t = DAY_SHEET[language];
  const formatted = new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long' })
    .format(new Date(`${date}T00:00`));
  const title = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  function addShift(type: AppData['shiftTypes'][number]) {
    const entry = { id: newId(), typeId: type.id, notes: '' };
    if (!onSave({ shifts: upsert(data.shifts, date, entry) })) return;
    onClose();
    onToast(type.isWork && (!type.start || !type.end)
      ? t.toast_no_times.replace('{name}', () => type.name)
      : t.toast_shift_added);
  }

  const chips = (data.shifts[date] ?? []).map((entry) => {
    const type = data.shiftTypes.find((item) => item.id === entry.typeId);
    if (!type) return null;
    return (
      <div key={entry.id} className="week-chip" style={{ background: type.color, color: isLight(type.color) ? '#14161F' : '#FFFFFF' }}>
        <ShiftIcon name={type.icon} /><span>{type.name}</span>
        <button aria-label={(language === 'es' ? 'Eliminar ' : 'Delete ') + type.name} onClick={() => {
          if (onSave({ shifts: remove(data.shifts, date, entry.id) })) onToast(t.toast_shift_removed);
        }} style={{
          background: 'rgba(0,0,0,.18)', border: 'none', borderRadius: '50%', width: 15, height: 15,
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'inherit', marginLeft: 2,
          padding: 0, fontSize: 'calc(9px * var(--fs-mult, 1))', lineHeight: 1,
        }}>✕</button>
      </div>
    );
  }).filter(Boolean);

  return (
    <Sheet language={language} onClose={onClose} title={title}>
      <h2>{title}</h2>
      {chips.length ? <div className="week-chip-row" style={{ marginBottom: 14 }}>{chips}</div> :
        <div className="text-muted" style={{ fontSize: 'calc(13px * var(--fs-mult, 1))', marginBottom: 14 }}>{t.no_shifts}</div>}
      {data.shiftTypes.length > 0 && (
        <div className="field">
          <label>{t.add_shift}</label>
          <div className="type-grid">
            {data.shiftTypes.map((type) => (
              <button key={type.id} className="type-chip" style={{ color: type.color }} onClick={() => addShift(type)}>
                <span style={{ color: type.color }}><ShiftIcon name={type.icon} /></span>{type.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <NoteForm quick data={data} language={language} date={date} onSave={onSave} onToast={onToast}
        onDone={onClose} onEdit={(note) => { onClose(); onEdit(note); }} />
      <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => { onClose(); onDay(date); }}>{t.open_full_day}</button>
    </Sheet>
  );
}
