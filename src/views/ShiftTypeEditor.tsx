import { newId } from '../domain/newId';
import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { ShiftIconGrid } from '../components/icons';
import type { AppData } from '../domain/appData';
import { SHIFT_TYPES } from '../i18n/shiftTypes';

const colors = [
  { value: '#6C5CE7', es: 'Violeta', en: 'Violet' },
  { value: '#FFA94D', es: 'Naranja', en: 'Orange' },
  { value: '#FF6B4A', es: 'Coral', en: 'Coral' },
  { value: '#2DD4BF', es: 'Turquesa', en: 'Turquoise' },
  { value: '#52B788', es: 'Verde', en: 'Green' },
  { value: '#FF5C8A', es: 'Rosa', en: 'Pink' },
  { value: '#4D96FF', es: 'Azul', en: 'Blue' },
  { value: '#FFD93D', es: 'Amarillo', en: 'Yellow' },
  { value: '#E5484D', es: 'Rojo', en: 'Red' },
  { value: '#8890A6', es: 'Gris azulado', en: 'Blue gray' },
  { value: '#5B5FEF', es: 'Índigo', en: 'Indigo' },
  { value: '#22D3EE', es: 'Cian', en: 'Cyan' },
];

interface Props {
  language: 'en' | 'es';
  onClose: () => void;
  existing?: AppData['shiftTypes'][number];
  onCancel: () => void;
  onSave: (type: AppData['shiftTypes'][number]) => void;
  onToast: (message: string) => void;
}

export function ShiftTypeEditor({ language, existing, onClose, onCancel, onSave, onToast }: Props) {
  const t = SHIFT_TYPES[language];
  const title = existing ? t.edit_shift_type : t.new_shift_type;
  const [expanded, setExpanded] = useState(false);
  const [name, setName] = useState(existing?.name ?? '');
  const [isWork, setIsWork] = useState(existing?.isWork ?? true);
  const [isExtra, setIsExtra] = useState(existing?.isExtra ?? false);
  const [isVacation, setIsVacation] = useState(existing?.isVacation ?? false);
  const [start, setStart] = useState(existing?.start ?? '09:00');
  const [end, setEnd] = useState(existing?.end ?? '17:00');
  const [breakMins, setBreakMins] = useState(String(existing?.breakMins || 0));
  const [color, setColor] = useState(existing?.color ?? colors[0].value);
  const original = existing?.color;
  const palette = original && !colors.some(item => item.value === original)
    ? [...colors, { value: original, es: 'Color original ' + original, en: 'Original color ' + original }]
    : colors;
  const [icon, setIcon] = useState(existing?.icon ?? 'sun');

  function save() {
    if (!name.trim()) return onToast(t.give_name_first);
    onSave({ id: existing?.id ?? newId(), name: name.trim(), start, end, breakMins: Number(breakMins) || 0, color, icon,
      isWork, isExtra: isWork && isExtra, isVacation: !isWork && isVacation,
    });
  }

  return (
    <Sheet language={language} title={title} onClose={onClose}>
      <div className="type-editor-content">
        <h2>{title}</h2>
        <div className="field">
          <label htmlFor="typeName">{t.name_label}</label>
          <input id="typeName" type="text" placeholder={t.name_placeholder} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <div className="checkbox-row">
            <input id="typeIsWork" type="checkbox" checked={isWork} onChange={(e) => setIsWork(e.target.checked)} />
            <label htmlFor="typeIsWork">{t.counts_as_work}</label>
          </div>
        </div>
        <div className="field">
          <div className="checkbox-row">
            <input id="typeCategory" type="checkbox" checked={isWork ? isExtra : isVacation}
              onChange={(e) => (isWork ? setIsExtra : setIsVacation)(e.target.checked)} />
            <label htmlFor="typeCategory">{isWork ? t.extra_shift : t.vacation}</label>
          </div>
        </div>
        {isWork && <>
          <div className="field two-col">
            <div><label htmlFor="typeStart">{t.start_time}</label><input id="typeStart" type="time" value={start} onChange={(e) => setStart(e.target.value)} /></div>
            <div><label htmlFor="typeEnd">{t.end_time}</label><input id="typeEnd" type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></div>
          </div>
          <div className="field">
            <label htmlFor="typeBreak">{t.break_duration}</label>
            <input id="typeBreak" type="number" min={0} step={5} value={breakMins} onChange={(e) => setBreakMins(e.target.value)} />
          </div>
        </>}
        <div className="field">
          <span className="field-label" id="typeColorLabel">{t.color_label}</span>
          <div className="swatch-grid" role="group" aria-labelledby="typeColorLabel">
            {palette.map(item => (
              <button key={item.value} type="button" className={color === item.value ? 'swatch selected' : 'swatch'}
                aria-label={item[language]} aria-pressed={color === item.value}
                style={{ background: item.value }} onClick={() => setColor(item.value)} />
            ))}
          </div>
        </div>
        <div className="field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span className="field-label" id="typeIconLabel" style={{ margin: 0 }}>{t.icon_label}</span>
            <button type="button" id="typeIconsToggleBtn" aria-expanded={expanded} aria-controls="typeIconsGrid" onClick={() => setExpanded(!expanded)} style={{
              background: 'none', border: 'none', color: 'var(--accent)', fontWeight: 700,
              fontSize: 'calc(12px * var(--fs-mult, 1))', padding: 0, cursor: 'pointer',
            }}>{expanded ? t.show_less_icons : t.show_more_icons}</button>
          </div>
          <ShiftIconGrid labels={t.icons} expanded={expanded} selected={icon} onPick={setIcon} />
        </div>
        <button className="btn btn-primary" onClick={save}>{t.save_shift_type}</button>
        <button className="btn btn-ghost" style={{ marginTop: 10 }} onClick={onCancel}>{t.cancel}</button>
      </div>
    </Sheet>
  );
}
