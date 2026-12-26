import { useState } from 'react';
import type { AppData } from '../data/storage';
import { RangeForm } from './RangeForm';
import { deleteType } from '../domain/types';

type Type = AppData['shiftTypes'][number];

const COLORS = ['#6C5CE7', '#FFA94D', '#FF6B4A', '#2DD4BF', '#52B788', '#FF5C8A', '#4D96FF', '#FFD93D', '#E5484D', '#8890A6', '#5B5FEF', '#22D3EE'];

interface Props {
  data: AppData;
  language: 'en' | 'es';
  onSave: (changes: Partial<AppData>) => void;
}

export function TypesView({ data, language, onSave }: Props) {
  const [draft, setDraft] = useState<Type | null>(null);
  const es = language === 'es';
  const [rangeId, setRangeId] = useState('');
  const change = (changes: Partial<Type>) => setDraft((current) => current && { ...current, ...changes });

  function save(type: Type) {
    const exists = data.shiftTypes.some((other) => other.id === type.id);
    const shiftTypes = exists
      ? data.shiftTypes.map((other) => (other.id === type.id ? type : other))
      : [...data.shiftTypes, type];
    onSave({ shiftTypes });
    setDraft(null);
  }

  function destroy(type: Type) {
    const question = es ? `¿Eliminar "${type.name}" y todos sus turnos?` : `Delete "${type.name}" and all its shifts?`;
    if (window.confirm(question)) onSave(deleteType(data, type.id));
  }

  if (rangeId) {
    return <RangeForm data={data} language={language} typeId={rangeId} onSave={onSave} onClose={() => setRangeId('')} />;
  }

  if (draft) {
    return (
      <div style={{ display: 'grid', gap: 10 }}>
        <label>{es ? 'Nombre' : 'Name'}<input type="text" value={draft.name} onChange={(e) => change({ name: e.target.value })} /></label>
        <label><input type="checkbox" checked={draft.isWork} onChange={(e) => change({ isWork: e.target.checked })} /> {es ? 'Es trabajo' : 'Is work'}</label>
        {draft.isWork && (
          <>
            <label>{es ? 'Inicio' : 'Start'}<input type="time" value={draft.start} onChange={(e) => change({ start: e.target.value })} /></label>
            <label>{es ? 'Fin' : 'End'}<input type="time" value={draft.end} onChange={(e) => change({ end: e.target.value })} /></label>
            <label>{es ? 'Descanso (minutos)' : 'Break (minutes)'}
              <input type="number" min="0" value={draft.breakMins} onChange={(e) => change({ breakMins: Number(e.target.value) })} />
            </label>
          </>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {COLORS.map((color) => (
            <button key={color} aria-label={color} onClick={() => change({ color })}
              style={{ width: 32, height: 32, borderRadius: '50%', background: color, border: draft.color === color ? '3px solid var(--text)' : 'none' }} />
          ))}
        </div>
        <button className="btn btn-primary" disabled={!draft.name.trim()} onClick={() => save({ ...draft, name: draft.name.trim() })}>
          {es ? 'Guardar' : 'Save'}
        </button>
        <button className="btn" onClick={() => setDraft(null)}>{es ? 'Cancelar' : 'Cancel'}</button>
      </div>
    );
  }

  return (
    <div className="agenda-list">
      {data.shiftTypes.map((type) => (
        <div key={type.id} className="agenda-item">
          <span style={{ width: 16, height: 16, borderRadius: '50%', background: type.color }} />
          <div className="agenda-body"><div className="agenda-name">{type.name}</div></div>
          <button className="icon-btn" aria-label={es ? 'Asignar por rango' : 'Assign range'} onClick={() => setRangeId(type.id)}>⇥</button>
          <button className="icon-btn" aria-label={es ? 'Editar' : 'Edit'} onClick={() => setDraft(type)}>✎</button>
          <button className="icon-btn" aria-label={es ? 'Borrar' : 'Delete'} onClick={() => destroy(type)}>✕</button>
        </div>
      ))}
      <button className="btn btn-primary" onClick={() =>
        setDraft({ id: crypto.randomUUID(), name: '', start: '09:00', end: '17:00', breakMins: 0, isWork: true, color: '#6C5CE7' })}>
        {es ? 'Nuevo tipo' : 'New type'}
      </button>
    </div>
  );
}
