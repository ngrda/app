import type { UpdateAppData } from '../useAppData';
import { newId } from '../domain/newId';
import { useState } from 'react';
import { BlankCalendarIcon, ChevronLeft, ChevronRight, LayersIcon, NoteIcon, PlusIcon, ShiftIcon } from '../components/icons';
import type { AppData } from '../domain/appData';
import { toDateKey } from '../domain/calendar';
import { upsert } from '../domain/edit';
import { ADD } from '../i18n/add';
import { ShiftTypeEditor } from './ShiftTypeEditor';
import { NoteForm } from './NoteForm';

export interface Editing { kind: 'shift' | 'note'; date: string; id: string }

interface Props {
  data: AppData;
  language: 'en' | 'es';
  date: Date;
  mode: Editing['kind'];
  editing: Editing | null;
  typeId: string;
  onDate: (date: Date) => void;
  onMode: (mode: Editing['kind']) => void;
  onPick: (id: string) => void;
  onEdit: (editing: Editing) => void;
  onSave: UpdateAppData;
  onDone: () => void;
  onToast: (message: string) => void;
}

export function AddView({ data, language, date, mode, editing, typeId, onDate, onMode, onPick, onEdit, onSave, onDone, onToast }: Props) {
  const t = ADD[language];
  const day = toDateKey(date);
  const today = day === toDateKey(new Date());
  const weekday = date.toLocaleDateString(language, { weekday: 'long' });
  const selected = data.shiftTypes.find((type) => type.id === typeId) ?? data.shiftTypes[0];
  const [creating, setCreating] = useState(false);
  const [notes, setNotes] = useState('');
  const [revision, setRevision] = useState(0);

  function switchMode(next: Editing['kind']) {
    setNotes('');
    setRevision((value) => value + 1);
    onMode(next);
  }

  function move(step: number) {
    onDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + step));
  }

  function createType(type: AppData['shiftTypes'][number]) {
    if (!onSave({ shiftTypes: [...data.shiftTypes, type] })) return;
    onPick(type.id);
    setCreating(false);
    onToast(t.toast_type_created);
  }

  function saveShift() {
    if (!selected) return onToast(t.toast_pick_type);
    const entry = { id: newId(), typeId: selected.id, notes: notes.trim() };
    if (!onSave({ shifts: upsert(data.shifts, day, entry) })) return;
    onDone();
    onToast(selected.isWork && (!selected.start || !selected.end)
      ? t.toast_no_times.replace('{name}', () => selected.name)
      : t.toast_shift_added);
  }

  return (
    <div className="addview">
      <div className="composer-datebar">
        <button aria-label={language === 'es' ? 'Día anterior' : 'Previous day'} className="icon-btn" onClick={() => move(-1)}><ChevronLeft /></button>
        <div className="dn-mid">
          <div className="dn-dow">{today ? t.today : weekday.charAt(0).toUpperCase() + weekday.slice(1)}</div>
          <div className="dn-date">{date.toLocaleDateString(language, { dateStyle: 'long' })}</div>
          {!today && <button className="today-jump" onClick={() => onDate(new Date())}>{t.jump_today}</button>}
        </div>
        <button aria-label={language === 'es' ? 'Día siguiente' : 'Next day'} className="icon-btn" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <div className="modeToggle">
        <button className={mode === 'shift' ? 'active' : ''} onClick={() => switchMode('shift')}><BlankCalendarIcon /> {t.mode_shift}</button>
        <button className={mode === 'note' ? 'active' : ''} onClick={() => switchMode('note')}><NoteIcon /> {t.mode_note}</button>
      </div>
      {mode === 'note' ? <>
        {editing && <div className="editing-banner">
          <span>{t.editing_note_banner}</span>
          <button onClick={() => switchMode('note')}>{t.cancel}</button>
        </div>}
        <NoteForm key={`${editing?.id ?? 'new'}-${revision}`} editing={editing} data={data} language={language} date={day}
          onEdit={onEdit} onSave={onSave} onToast={onToast} onDone={onDone} />
      </> : !data.shiftTypes.length ? (
        <div className="card" style={{ marginTop: 2 }}>
          <div style={{ fontWeight: 700, fontSize: 'calc(14.5px * var(--fs-mult, 1))', marginBottom: 6 }}>{t.create_first_type_title}</div>
          <div className="text-muted" style={{ fontSize: 'calc(13px * var(--fs-mult, 1))', lineHeight: 1.5, marginBottom: 12 }}>{t.create_first_type_sub}</div>
          <button className="btn btn-primary" onClick={() => setCreating(true)}><LayersIcon /> {t.manage_types}</button>
        </div>
      ) : <>
        <div className="field">
          <label>{t.shift_type_label}</label>
          <div className="type-grid">
            {data.shiftTypes.map(({ id, name, icon, color }) => (
              <button key={id} className={selected.id === id ? 'type-chip selected' : 'type-chip'} style={{ color }} onClick={() => onPick(id)}>
                <span style={{ color }}><ShiftIcon name={icon} /></span>{name}
              </button>
            ))}
            <button className="type-chip" onClick={() => setCreating(true)}><span><PlusIcon /></span>{t.new_shift_type}</button>
          </div>
        </div>
        <div className="field">
          <label>{t.notes_optional}</label>
          <textarea id="addShiftNotes" placeholder={t.shift_notes_placeholder2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={saveShift}><PlusIcon /> {t.add_shift}</button>
      </>}
      {creating && <ShiftTypeEditor language={language} onClose={() => setCreating(false)} onCancel={() => setCreating(false)} onSave={createType} onToast={onToast} />}
    </div>
  );
}
