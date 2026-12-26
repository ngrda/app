import { useEffect, useState, type ChangeEvent } from 'react';
import { MonthView } from './views/MonthView';
import { WeekView } from './views/WeekView';
import { DayView } from './views/DayView';
import { ListView } from './views/ListView';
import { MetricsView } from './views/MetricsView';
import { AddView, type Editing } from './views/AddView';
import { TypesView } from './views/TypesView';
import { SettingsView } from './views/SettingsView';
import { useReminders } from './useReminders';
import { loadData, parseBackup, saveData, saveKey, type AppData } from './data/storage';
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
  useReminders(data, language);

  useEffect(() => {
    const zoom = { sm: 0.92, md: 1, lg: 1.12, xl: 1.24 }[data.settings.fontSize ?? 'md'];
    document.documentElement.style.setProperty('--fs-mult', String(zoom));
  }, [data.settings.fontSize]);
  const [panel, setPanel] = useState<'metrics' | 'settings' | 'types' | null>(null);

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

  const view = panel ?? activeTab;
  const [editing, setEditing] = useState<Editing | null>(null);

  function update(changes: Partial<AppData>) {
    const keys = Object.keys(changes) as (keyof AppData)[];
    if (keys.some((key) => damaged.includes(key))) return window.alert(text.damaged);
    try {
      keys.forEach((key) => saveKey(key, changes[key]));
    } catch {
      return window.alert(language === 'es' ? 'No se pudo guardar' : 'Could not save');
    }
    setStore(loadData());
    setEditing(null);
    if (changes.settings?.theme) setIsDark(changes.settings.theme === 'dark');
    if (view === 'add') setActiveTab('list');
  }

  const [start, setStart] = useState('');

  function openDate(tab: 'add' | 'day', date: string) {
    setEditing(null);
    setStart(date);
    setActiveTab(tab);
  }

  function edit(next: Editing) {
    setEditing(next);
    setActiveTab('add');
  }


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
          <button className="icon-btn" aria-label="Estadísticas" onClick={() => setPanel('metrics')}><MetricsIcon /></button>
          <button className="icon-btn" aria-label="Tipos de turno" onClick={() => setPanel('types')}><TypesIcon /></button>
          <button className="icon-btn" aria-label="Ajustes" onClick={() => setPanel('settings')}><SettingsIcon /></button>
          <button className="icon-btn" aria-label="Cambiar tema" onClick={() => update({ settings: { ...data.settings, theme: isDark ? 'light' : 'dark' } })}>
            {isDark ? <SunThemeIcon /> : <MoonThemeIcon />}
          </button>
        </div>
      </header>
      <main id="view-root" className={view === 'month' ? 'fullbleed' : ''}>
        {view === 'settings' ? <SettingsView data={data} language={language} isDark={isDark} onSave={update} onRestore={restore} /> : view === 'types' ? <TypesView data={data} language={language} onSave={update} /> : view === 'metrics' ? <MetricsView data={data} language={language} /> : view === 'list' ? <ListView data={data} language={language} onSave={update} onEdit={edit} /> : view === 'add' ? <AddView key={editing?.id ?? 'new'} data={data} language={language} editing={editing} start={start} onSave={update} /> : view === 'month' ? <MonthView data={data} language={language} onSave={update} onEdit={edit} onNote={(date) => openDate('add', date)} onDay={(date) => openDate('day', date)} /> : view === 'week' ? <WeekView data={data} language={language} /> : view === 'day' ? <DayView data={data} language={language} start={start} /> : null}
        {damaged.length > 0 && <p role="alert">{text.damaged}: {damaged.join(', ')}</p>}
      </main>
      <BottomNav labels={text} activeTab={activeTab} onSelect={(tab) => { setPanel(null); setEditing(null); setStart(''); setActiveTab(tab); }} />
    </>
  );
}
