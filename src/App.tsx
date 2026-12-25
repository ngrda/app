import { useEffect, useState, type ChangeEvent } from 'react';
import { MonthView } from './views/MonthView';
import { WeekView } from './views/WeekView';
import { DayView } from './views/DayView';
import { loadData, parseBackup, saveData } from './data/storage';
import { BottomNav, type Tab } from './components/BottomNav';
import { MetricsIcon, MoonThemeIcon, SettingsIcon, SunThemeIcon, TypesIcon } from './components/icons';

const TEXT = {
  en: { list: 'List', day: 'Day', week: 'Week', month: 'Month', add: 'Add', title: 'Shift Planner', restore: 'Restore backup', types: 'shift types', days: 'days with shifts', notes: 'days with notes', damaged: 'Some saved data could not be read', invalid: 'Could not read that backup file', confirm: 'Replace your current data?' },
  es: { list: 'Lista', day: 'Día', week: 'Semana', month: 'Mes', add: 'Añadir', title: 'Turno Plan', restore: 'Restaurar copia', types: 'tipos de turno', days: 'días con turnos', notes: 'días con notas', damaged: 'Algunos datos guardados no se pudieron leer', invalid: 'No se pudo leer esa copia', confirm: '¿Reemplazar tus datos actuales?' },
};

export default function App() {
  const [{ data, damaged }, setStore] = useState(loadData);
  const language = data.settings.language ?? (navigator.language.startsWith('es') ? 'es' : 'en');
  const text = TEXT[language];

  async function restore(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const restored = parseBackup(await file.text());
      if (!window.confirm(text.confirm)) return;
      saveData(restored);
      setStore(loadData());
      setIsDark(restored.settings.theme !== 'light');
    } catch {
      window.alert(text.invalid);
    }
  }

  const [activeTab, setActiveTab] = useState<Tab>('month');
  const [isDark, setIsDark] = useState(data.settings.theme !== 'light');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.style.setProperty('--accent', isDark ? '#9C90FF' : '#6C5CE7');
    root.style.setProperty('--accent-text', isDark ? '#14161F' : '#FFFFFF');
  }, [isDark]);

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" style={{ background: 'none', boxShadow: 'none' }}>
            <img src="/icons/app.png" alt="" style={{ width: '100%', height: '100%' }} />
          </div>
          <h1>{text.title}</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" aria-label="Estadísticas"><MetricsIcon /></button>
          <button className="icon-btn" aria-label="Tipos de turno"><TypesIcon /></button>
          <button className="icon-btn" aria-label="Ajustes"><SettingsIcon /></button>
          <button className="icon-btn" aria-label="Cambiar tema" onClick={() => setIsDark(!isDark)}>
            {isDark ? <SunThemeIcon /> : <MoonThemeIcon />}
          </button>
        </div>
      </header>
      <main id="view-root" className={activeTab === 'month' ? 'fullbleed' : ''}>
        {activeTab === 'month' ? <MonthView data={data} language={language} /> : activeTab === 'week' ? <WeekView data={data} language={language} /> : activeTab === 'day' ? <DayView data={data} language={language} /> : <>
        {damaged.length > 0 && <p role="alert">{text.damaged}: {damaged.join(', ')}</p>}
        <p>{data.shiftTypes.length} {text.types}</p>
        <p>{Object.keys(data.shifts).length} {text.days}</p>
        <p>{Object.keys(data.notes).length} {text.notes}</p>
        <label>{text.restore} <input type="file" accept="application/json" onChange={restore} /></label>
        </>}
      </main>
      <BottomNav labels={text} activeTab={activeTab} onSelect={setActiveTab} />
    </>
  );
}
