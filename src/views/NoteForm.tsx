import { newId } from '../domain/newId';
import { useRef, useState } from 'react';
import { BellIcon, CloseIcon, EditIcon, PlusIcon, TrashIcon } from '../components/icons';
import { NoteTimeField } from '../components/NoteTimeField';
import { loadData, type AppData } from '../data/storage';
import { remove, upsert } from '../domain/edit';
import { ADD } from '../i18n/add';
import type { Editing } from './AddView';

interface Props {
  data: AppData;
  language: 'en' | 'es';
  date: string;
  quick?: boolean;
  editing?: Editing | null;
  onEdit: (editing: Editing) => void;
  onSave: (changes: Partial<AppData>) => boolean;
  onToast: (message: string) => void;
  onDone: () => void;
}

function readDuration(input: HTMLInputElement | null) {
  return Math.max(0, parseInt(input?.value ?? '', 10) || 0);
}

export function NoteForm({ data, language, date, quick, editing, onEdit, onSave, onToast, onDone }: Props) {
  const t = ADD[language];
  const prefix = quick ? 'quickNote' : 'addNote';
  const original = editing ? data.notes[editing.date]?.find((note) => note.id === editing.id) : undefined;
  const notes = (data.notes[date] ?? []).filter((note) => note.id !== editing?.id);
  const lead = original?.notifyHours && original.notifyHours > 0 ? original.notifyHours : 1;
  const noteText = useRef<HTMLTextAreaElement>(null);
  const hours = useRef<HTMLInputElement>(null);
  const minutes = useRef<HTMLInputElement>(null);
  const [time, setTime] = useState(original?.time ?? '');
  const [notify, setNotify] = useState(original?.notify ?? false);
  const timeField = <NoteTimeField id={quick ? 'quickNoteTime' : 'addNoteTime'} language={language} value={time} onChange={setTime} />;

  async function enableReminders() {
    if (typeof Notification === 'undefined') return;
    const permission = Notification.permission === 'default'
      ? await Notification.requestPermission()
      : Notification.permission;
    if (permission !== 'granted') return onToast(t.reminders_denied);
    const { settings } = loadData().data;
    if (!settings.remindersEnabled) onSave({ settings: { ...settings, remindersEnabled: true } });
  }

  function saveNote() {
    const text = noteText.current?.value.trim();
    if (!text) return onToast(t.toast_write_something);
    if (notify && !time) return onToast(t.toast_need_time_for_notify);
    const notifyHours = readDuration(hours.current) + readDuration(minutes.current) / 60 || 1;
    const note = { ...original, id: editing?.id ?? newId(), text, time, notify, notifyHours };
    if (!onSave({ notes: upsert(data.notes, date, note, editing?.date) })) return;
    if (notify) void enableReminders();
    onDone();
    onToast(t.toast_note_saved);
  }

  return (
    <>
      <div className="field">
        {quick && <label>{t.add_note}</label>}
        <textarea id={`${prefix}Text`} rows={quick ? 3 : 4} defaultValue={original?.text ?? ''} ref={noteText} placeholder={t.note_placeholder} />
      </div>
      <div className="field">
        <label>{t.note_time_label}</label>
        {quick ? timeField : (
          <div className="note-time-row">
            {timeField}
            <button className="clear-time-btn" type="button" onClick={() => setTime('')} aria-label={t.clear_time}><CloseIcon /></button>
          </div>
        )}
      </div>
      <div className="field">
        <div className="checkbox-row">
          <input type="checkbox" id={`${prefix}Notify`} checked={notify} onChange={(event) => setNotify(event.target.checked)} />
          <label htmlFor={`${prefix}Notify`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <BellIcon />{t.note_notify_label}
          </label>
        </div>
      </div>
      <div className="field" id={`${prefix}NotifyHoursField`} style={{ display: notify ? '' : 'none' }}>
        <label>{t.note_notify_hours_label}</label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="number" id={`${prefix}NotifyH`} ref={hours} min={0} max={72} step={1} defaultValue={Math.floor(lead)} style={{ flex: 1 }} aria-label={t.hours_label} />
          <span className="text-muted mono">h</span>
          <input type="number" id={`${prefix}NotifyM`} ref={minutes} min={0} max={59} step={1} defaultValue={Math.round((lead % 1) * 60)} style={{ flex: 1 }} aria-label={t.minutes_label} />
          <span className="text-muted mono">min</span>
        </div>
      </div>
      <button className="btn btn-primary" onClick={saveNote}>{editing ? <><EditIcon />{t.save_changes}</> : <><PlusIcon />{t.add_note}</>}</button>
      {notes.length > 0 && <>
        <div className="section-title">{t.other_notes_day}</div>
        <div className="notelist">
          {notes.map((note) => (
            <div className="note-mini" key={note.id}>
              <p>{note.time && <span className="mono" style={{ color: 'var(--text-muted)', fontSize: 'calc(11.5px * var(--fs-mult, 1))', marginRight: 6 }}>{note.time}</span>}{note.text}</p>
              <div className="note-mini-actions">
                <button aria-label={quick ? 'Edit note' : 'Edit'} onClick={() => onEdit({ kind: 'note', date, id: note.id })}><EditIcon /></button>
                <button aria-label="Delete" onClick={() => {
                  if (onSave({ notes: remove(data.notes, date, note.id) })) onToast(t.toast_note_removed);
                }}><TrashIcon /></button>
              </div>
            </div>
          ))}
        </div>
      </>}
    </>
  );
}
