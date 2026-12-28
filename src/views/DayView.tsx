import { useLayoutEffect, useState } from 'react';
import { BlankCalendarIcon, ChevronDown, ChevronLeft, ChevronRight, LayersIcon, NoteIcon, PlusIcon } from '../components/icons';
import type { AppData } from '../domain/appData';
import { toDateKey } from '../domain/calendar';
import { textColor } from '../domain/colors';
import { remove, upsert } from '../domain/edit';
import type { ShiftEntry } from '../domain/shiftMath';
import { HOUR_HEIGHT, timelineBlock, timelineTop, toMinutes } from '../domain/timeline';
import { DAY } from '../i18n/day';
import { AgendaList } from './AgendaList';
import { DayPicker } from './DayPicker';
import { ShiftEditor } from './ShiftEditor';
import { useDayPullBack } from './useDayPullBack';

interface Props {
  data: AppData;
  language: 'en' | 'es';
  date: Date;
  onDate: (day: string) => void;
  onBack?: () => void;
  onAdd: (mode: 'shift' | 'note', noteId?: string) => void;
  onTypes: () => void;
  onSave: (changes: Partial<AppData>) => boolean;
  onToast: (message: string) => void;
}

export function DayView({ data, language, date, onDate, onBack, onAdd, onTypes, onSave, onToast }: Props) {
  const [picker, setPicker] = useState(false);
  const [editing, setEditing] = useState<ShiftEntry | null>(null);
  const day = toDateKey(date);
  const now = new Date();
  const today = toDateKey(now) === day;
  const weekday = date.toLocaleDateString(language, { weekday: 'long' });
  const t = DAY[language];
  const move = (step: number) => onDate(toDateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + step)));
  const entries = data.shifts[day] ?? [];
  const notes = data.notes[day] ?? [];
  const byId = new Map(data.shiftTypes.map((type) => [type.id, type]));
  const timed = entries.flatMap((entry) => {
    const type = byId.get(entry.typeId);
    return type?.isWork && type.start && type.end ? [{ entry, type }] : [];
  });
  const timedIds = new Set(timed.map(({ entry }) => entry.id));
  const allDay = entries.filter((entry) => !timedIds.has(entry.id));
  const timedNotes = notes.filter((note) => note.time);
  const allDayNotes = notes.filter((note) => !note.time);
  const hasAgenda = allDay.length + allDayNotes.length > 0;
  const hasTimeline = timed.length + timedNotes.length > 0;
  const canReturn = !!onBack;
  useDayPullBack(onBack);
  useLayoutEffect(() => {
    if (canReturn || !hasTimeline) return;
    const frame = requestAnimationFrame(() => {
      const target = document.querySelector('.now-line') ?? document.querySelector('.timeline-event');
      target?.scrollIntoView({ block: 'center' });
    });
    return () => cancelAnimationFrame(frame);
  }, [date, canReturn, hasTimeline, data.shifts, data.notes]);

  function deleteShift(id: string) {
    if (!onSave({ shifts: remove(data.shifts, day, id) })) return;
    setEditing(null);
    onToast(t.toast_shift_removed);
  }

  function saveShift(updated: ShiftEntry) {
    if (!onSave({ shifts: upsert(data.shifts, day, updated) })) return;
    setEditing(null);
    const type = byId.get(updated.typeId);
    onToast(type?.isWork && (!type.start || !type.end)
      ? t.toast_no_times.replace('{name}', () => type.name)
      : t.toast_shift_updated);
  }

  return (
    <>
      {onBack && <div className="day-pullback-hint" onClick={onBack} aria-label={t.back}><ChevronDown /></div>}
      <div className="dateflip">
        <button className="icon-btn" aria-label={language === 'es' ? 'Día anterior' : 'Previous day'} onClick={() => move(-1)}><ChevronLeft /></button>
        <button className="picker-trigger" aria-haspopup="dialog" onClick={() => setPicker(true)}>
          <span className="today-label">{today ? t.today : weekday.charAt(0).toUpperCase() + weekday.slice(1)}</span>
          <span className="date-heading">{date.toLocaleDateString(language, { dateStyle: 'long' })}</span>
        </button>
        <button className="icon-btn" aria-label={language === 'es' ? 'Día siguiente' : 'Next day'} onClick={() => move(1)}><ChevronRight /></button>
      </div>
      {!hasAgenda && !hasTimeline && (
        <div className="empty-state">
          <BlankCalendarIcon />
          <div className="title">{t.nothing_scheduled}</div>
          <div>{t.nothing_scheduled_sub}</div>
        </div>
      )}
      {hasAgenda && <>
        <div className="section-title" style={{ marginTop: 0 }}>{t.all_day}</div>
        <AgendaList data={data} language={language} day={day} entries={allDay} notes={allDayNotes}
          onEditShift={setEditing} onDeleteShift={deleteShift} onEditNote={(id) => onAdd('note', id)}
          onSave={onSave} onToast={onToast} />
      </>}
      {hasTimeline ? <>
        <div className="section-title">{t.timeline}</div>
        <div className="timeline-wrap" style={{ height: 24 * HOUR_HEIGHT }}>
          <div className="timeline-hours">
            {Array.from({ length: 24 }, (_, hour) => (
              <div key={hour} className="hour-row"><span className="hour-label">{`${String(hour).padStart(2, '0')}:00`}</span></div>
            ))}
          </div>
          <div className="timeline-events">
            {timed.map(({ entry, type }) => {
              const block = timelineBlock(type.start, type.end);
              const overnight = toMinutes(type.end) <= toMinutes(type.start);
              return (
                <div key={entry.id} className="timeline-event" onClick={() => setEditing(entry)}
                  style={{ ...block, background: type.color, color: textColor(type.color) }}>
                  <div className="te-name">{type.name + (overnight ? ' ›' : '')}</div>
                  <div className="te-time">{`${type.start}–${type.end}`}</div>
                  {entry.notes && block.height > 50 && <div className="te-notes">{entry.notes}</div>}
                </div>
              );
            })}
            {timedNotes.map((note) => (
              <div key={note.id} className="timeline-event note-event" style={{ top: timelineTop(toMinutes(note.time!)), height: 58 }}
                onClick={() => onAdd('note', note.id)}>
                <div className="te-name"><NoteIcon />{note.time}</div>
                <div className="te-notes">{note.text}</div>
              </div>
            ))}
            {today && <div className="now-line" style={{ top: timelineTop(now.getHours() * 60 + now.getMinutes()) }}><span /></div>}
          </div>
        </div>
      </> : hasAgenda && (
        <div className="text-muted" style={{ fontSize: 'calc(13px * var(--fs-mult, 1))', marginTop: 14 }}>{t.no_timed_shifts}</div>
      )}
      <div className="quickadd-row">
        <button className="add-shift-row" onClick={() => onAdd('shift')}><PlusIcon /> {t.add_shift}</button>
        <button className="add-shift-row" onClick={() => onAdd('note')}><NoteIcon /> {t.add_note}</button>
      </div>
      {data.shiftTypes.length === 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 'calc(14.5px * var(--fs-mult, 1))', marginBottom: 6 }}>{t.create_first_type_title}</div>
          <div className="text-muted" style={{ fontSize: 'calc(13px * var(--fs-mult, 1))', lineHeight: 1.5, marginBottom: 12 }}>{t.create_first_type_sub}</div>
          <button className="btn btn-primary" onClick={onTypes}><LayersIcon /> {t.manage_types}</button>
        </div>
      )}
      {picker && <DayPicker date={date} language={language} onPick={onDate} onClose={() => setPicker(false)} />}
      {editing && <ShiftEditor entry={editing} date={date} language={language} types={data.shiftTypes}
        onSave={saveShift} onRemove={() => deleteShift(editing.id)} onClose={() => setEditing(null)} />}
    </>
  );
}
