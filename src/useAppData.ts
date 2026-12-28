import { useState } from 'react';
import { deviceLanguage, loadData, makeBackup, parseBackup, saveData } from './data/storage';
import type { AppData } from './domain/appData';

export type UpdateAppData = (
  changes: Partial<AppData> | ((current: AppData) => Partial<AppData>)
) => boolean;

export function useAppData() {
  const [store, setStore] = useState(loadData);
  const { data, damaged } = store;
  const language = data.settings.language ?? deviceLanguage();
  const es = language === 'es';
  const damagedMessage = es ? 'Algunos datos guardados no se pudieron leer' : 'Some saved data could not be read';

  function persist(changes: Partial<AppData>, errorMessage: string) {
    try {
      saveData(changes);
    } catch {
      window.alert(errorMessage);
      return false;
    }
    setStore(loadData());
    return true;
  }

  const update: UpdateAppData = (changes) => {
    // A permission prompt can outlive the view that requested the update.
    const current = typeof changes === 'function' ? loadData() : store;
    const patch = typeof changes === 'function' ? changes(current.data) : changes;
    if (Object.keys(patch).some(key => current.damaged.includes(key))) {
      window.alert(damagedMessage);
      return false;
    }
    return persist(patch, es ? 'No se pudo guardar' : 'Could not save');
  };

  async function restore(file: File) {
    let restored: AppData;
    try {
      restored = parseBackup(await file.text());
    } catch {
      window.alert(es ? 'No se pudo leer esa copia' : 'Could not read that backup file');
      return false;
    }
    if (!window.confirm(es ? '¿Reemplazar tus datos actuales?' : 'Replace your current data?')) return false;
    // A validated backup can replace damaged keys that normal edits must preserve.
    return persist(restored, es
      ? 'No se pudo guardar la copia. Comprueba el espacio disponible.'
      : 'Could not save the backup. Check available storage.');
  }

  return { data, damaged, damagedMessage, language, update, backup: () => makeBackup(data), restore };
}
