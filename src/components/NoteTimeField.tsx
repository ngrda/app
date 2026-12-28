import { ClockIcon } from './icons';
import { DAY_SHEET } from '../i18n/daySheet';

interface Props {
  id: 'quickNoteTime' | 'addNoteTime';
  language: 'es' | 'en';
  value: string;
  onChange: (value: string) => void;
}

export function NoteTimeField({ id, language, value, onChange }: Props) {
  const t = DAY_SHEET[language];
  return (
    <div className={value ? 'time-field has-value' : 'time-field'}>
      <input id={id} type="time" aria-label={t.note_time_label} value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        onClick={(event) => {
          const field = event.currentTarget;
          field.focus();
          try {
            field.showPicker?.();
          } catch {
            // Some browsers only allow the native control to open its picker.
          }
        }} />
      <div className="time-placeholder"><ClockIcon /><span>{t.time_tap_hint}</span></div>
    </div>
  );
}
