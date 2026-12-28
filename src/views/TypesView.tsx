import { useState } from 'react';
import { CloseIcon, EditIcon, LayersIcon, PlusIcon, RangeIcon, ShiftIcon, TrashIcon } from '../components/icons';
import { Sheet } from '../components/Sheet';
import type { AppData } from '../domain/appData';
import { textColor } from '../domain/colors';
import { deleteType } from '../domain/types';
import { SHIFT_TYPES } from '../i18n/shiftTypes';
import { RangeForm } from './RangeForm';
import { ShiftTypeEditor } from './ShiftTypeEditor';

type Type = AppData['shiftTypes'][number];
type Action = { kind: 'edit'; type?: Type } | { kind: 'range'; type: Type };

interface Props {
  data: AppData;
  language: 'en' | 'es';
  onSave: (changes: Partial<AppData>) => boolean;
  onClose: () => void;
  onDeleted: (id: string) => void;
  onToast: (message: string) => void;
}

export function TypesView({ data, language, onSave, onClose, onDeleted, onToast }: Props) {
  const [action, setAction] = useState<Action | null>(null);
  const t = SHIFT_TYPES[language];
  const showManager = () => setAction(null);

  function save(type: Type) {
    const editing = action?.kind === 'edit' && action.type;
    const shiftTypes = editing
      ? data.shiftTypes.map((item) => item.id === type.id ? type : item)
      : [...data.shiftTypes, type];
    if (!onSave({ shiftTypes })) return;
    showManager();
    onToast(editing ? t.toast_type_updated : t.toast_type_created);
  }

  function destroy(type: Type) {
    const count = Object.values(data.shifts).reduce((sum, entries) =>
      sum + entries.filter((entry) => entry.typeId === type.id).length, 0);
    const question = t.confirm_delete_type.replace('{n}', String(count)).replace('{name}', () => type.name);
    if (!window.confirm(question) || !onSave(deleteType(data, type.id))) return;
    onDeleted(type.id);
    onToast(t.toast_type_deleted);
  }

  if (action?.kind === 'range') {
    return <RangeForm shifts={data.shifts} type={action.type} language={language} onSave={onSave}
      onCancel={showManager} onClose={onClose} onToast={onToast} />;
  }

  if (action?.kind === 'edit') {
    return <ShiftTypeEditor existing={action.type} language={language} onSave={save}
      onCancel={showManager} onClose={onClose} onToast={onToast} />;
  }

  return (
    <Sheet language={language} key={data.shiftTypes.length} title={t.shift_types_title} onClose={onClose}>
      <h2>{t.shift_types_title}<button className="icon-btn" aria-label={language === 'es' ? 'Cerrar' : 'Close'} onClick={onClose}><CloseIcon /></button></h2>
      {data.shiftTypes.map((type) => (
        <div key={type.id} className="shifttype-row">
          <div className="shifttype-swatch" style={{ background: type.color, color: textColor(type.color) }}>
            <ShiftIcon name={type.icon} />
          </div>
          <div className="shifttype-info">
            <div className="shifttype-name">{type.name}</div>
            <div className="shifttype-meta">{type.isWork
              ? [type.start && type.end && `${type.start}–${type.end}`, type.breakMins && `${type.breakMins}m ${t.brk_abbrev}`,
                type.isExtra && t.extra_shift].filter(Boolean).join(' · ')
              : type.isVacation ? t.vacation : t.not_counted_work}</div>
          </div>
          <div className="shifttype-actions">
            <button aria-label={language === 'es' ? 'Asignar a un periodo' : 'Assign to range'} onClick={() => setAction({ kind: 'range', type })}><RangeIcon /></button>
            <button aria-label={language === 'es' ? 'Editar' : 'Edit'} onClick={() => setAction({ kind: 'edit', type })}><EditIcon /></button>
            <button aria-label={language === 'es' ? 'Eliminar' : 'Delete'} onClick={() => destroy(type)}><TrashIcon /></button>
          </div>
        </div>
      ))}
      {!data.shiftTypes.length && (
        <div className="empty-state" style={{ padding: '24px 8px' }}>
          <LayersIcon />
          <div className="title">{t.no_shift_types_yet}</div>
          <div>{t.create_first_below}</div>
        </div>
      )}
      <button className="btn btn-primary" style={{ marginTop: 6 }} onClick={() => setAction({ kind: 'edit' })}>
        <PlusIcon />{t.new_shift_type}
      </button>
    </Sheet>
  );
}
