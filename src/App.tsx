import { createPortal } from 'react-dom';
import { useLayoutEffect, useEffect, useState, type ChangeEvent } from 'react';
import { toDateKey } from './domain/calendar';
import { MonthView } from './views/MonthView';
import { WeekView } from './views/WeekView';
import { DayView } from './views/DayView';
import { ListView } from './views/ListView';
import { MetricsView } from './views/MetricsView';
import { AddView, type Editing } from './views/AddView';
import { TypesView } from './views/TypesView';
import { Welcome } from './views/Welcome';
import { SettingsView } from './views/SettingsView';
import { useReminders } from './useReminders';
import { deviceLanguage, loadData, parseBackup, saveData, type AppData } from './data/storage';
import { BottomNav, type Tab } from './components/BottomNav';
import { MetricsIcon, MoonThemeIcon, SettingsIcon, SunThemeIcon, TypesIcon } from './components/icons';

const PALETTES = {
  violet: ['#6C5CE7', '#9C90FF'],
  blue: ['#2F6FE4', '#7FB2FF'],
  green: ['#15A05A', '#4ADE80'],
  coral: ['#EA5B33', '#FF9270'],
  pink: ['#DB3E8F', '#FF8FC4'],
  teal: ['#0C8F82', '#5EEAD4'],
} as const;

const TEXT = {
  en: { list: 'List', day: 'Day', week: 'Week', month: 'Month', add: 'Add', title: 'Shift Planner', restore: 'Restore backup', types: 'shift types', days: 'days with shifts', notes: 'days with notes', damaged: 'Some saved data could not be read', invalid: 'Could not read that backup file', confirm: 'Replace your current data?' },
  es: { list: 'Lista', day: 'Día', week: 'Semana', month: 'Mes', add: 'Añadir', title: 'Turno Plan', restore: 'Restaurar copia', types: 'tipos de turno', days: 'días con turnos', notes: 'días con notas', damaged: 'Algunos datos guardados no se pudieron leer', invalid: 'No se pudo leer esa copia', confirm: '¿Reemplazar tus datos actuales?' },
};

export default function App({ storageReady }: { storageReady: boolean }) {
  const [{ data, damaged }, setStore] = useState(loadData);
  const language = data.settings.language ?? deviceLanguage();
  const text = TEXT[language];
  useReminders(data, language);

  useLayoutEffect(() => {
    const zoom = { sm: 0.92, md: 1, lg: 1.12, xl: 1.24 }[data.settings.fontSize ?? 'md'];
    document.documentElement.style.setProperty('--fs-mult', String(zoom));
  }, [data.settings.fontSize]);
  const [panel, setPanel] = useState<'settings' | null>(null);
  const [metricsPeriod, setMetricsPeriod] = useState<'week' | 'month'>('week');
  const [typesOpen, setTypesOpen] = useState(false);

  async function restore(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const restored = parseBackup(await file.text());
      if (!window.confirm(text.confirm)) return;
      try {
        saveData(restored);
      } catch {
        window.alert(language === 'es' ? 'No se pudo guardar la copia. Comprueba el espacio disponible.' : 'Could not save the backup. Check available storage.');
        return;
      }
      setPanel(null);
      setEditing(null);
      setPaint(null);
      setSelectedTypeId('');
      setActiveTab('month');
      setStore(loadData());
      showToast(language === 'es' ? 'Copia restaurada' : 'Backup restored');
    } catch {
      window.alert(text.invalid);
    }
  }

  const [activeTab, setActiveTab] = useState<Tab | 'metrics'>('month');
  const isDark = data.settings.theme
    ? data.settings.theme === 'dark'
    : window.matchMedia('(prefers-color-scheme: dark)').matches;
  const [listQuery, setListQuery] = useState('');
  const [showPast, setShowPast] = useState(false);
  const [weekCursor, setWeekCursor] = useState(() => new Date());
  const [cursor, setCursor] = useState(() => new Date());
  const [paint, setPaint] = useState<string[] | null>(null);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.title = text.title;
  }, [language, text.title]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    const palette = PALETTES[data.settings.palette ?? 'violet'] ?? PALETTES.violet;
    root.style.setProperty('--accent', palette[isDark ? 1 : 0]);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#14161F' : '#F7F7F3');
    root.style.setProperty('--accent-text', isDark ? '#14161F' : '#FFFFFF');
  }, [isDark, data.settings.palette]);

  const view = activeTab;
  const [editing, setEditing] = useState<Editing | null>(null);

  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);
  function showToast(message: string) {
    setToast((previous) => ({ message, id: (previous?.id ?? 0) + 1 }));
  }
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function update(changes: Partial<AppData>) {
    const keys = Object.keys(changes) as (keyof AppData)[];
    if (keys.some((key) => damaged.includes(key))) {
      window.alert(text.damaged);
      return false;
    }
    try {
      saveData(changes);
    } catch {
      window.alert(language === 'es' ? 'No se pudo guardar' : 'Could not save');
      return false;
    }
    setStore(loadData());
    return true;
  }

  const [dayCursor, setDayCursor] = useState(() => new Date());
  const day = toDateKey(dayCursor);
  const setDay = (key: string) => setDayCursor(new Date(`${key}T00:00`));
  const [dayOrigin, setDayOrigin] = useState<Tab | 'metrics' | null>(null);
  const [addMode, setAddMode] = useState<Editing['kind']>('shift');
  const [selectedTypeId, setSelectedTypeId] = useState('');
  const [returnTab, setReturnTab] = useState<Tab | 'metrics'>('day');

  function openDay(date: string) {
    setEditing(null);
    setDayOrigin(activeTab);
    setDay(date);
    setActiveTab('day');
  }

  function changeMode(mode: Editing['kind']) {
    setEditing(null);
    setAddMode(mode);
  }

  function selectTab(tab: Tab | 'metrics') {
    setPanel(null);
    setDayOrigin(null);
    if (tab === 'add' && activeTab !== 'add') setReturnTab(activeTab);
    if (tab === 'day') setDayCursor(new Date());
    setActiveTab(tab);
  }

  function addFromDay(mode: Editing['kind'], noteId?: string) {
    changeMode(mode);
    if (noteId) setEditing({ kind: 'note', date: day, id: noteId });
    selectTab('add');
  }

  function edit(next: Editing) {
    setDay(next.date);
    setAddMode(next.kind);
    setEditing(next);
    selectTab('add');
  }

  function finishAdd() {
    setEditing(null);
    setActiveTab(returnTab);
  }

  return (
    <>
      {storageReady && !damaged.includes('settings') && <Welcome settings={data.settings} language={language} onSave={update} onToast={showToast} />}
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" style={{ background: 'none', boxShadow: 'none' }}>
            <img id="brandIconImg" src="/icons/app.png" alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <h1 id="appNameHeading">{text.title}</h1>
        </div>
        <div className="header-actions">
          <button className={activeTab === 'metrics' ? 'icon-btn accent' : 'icon-btn'} id="metricsHdrBtn" aria-label={language === 'es' ? 'Estadísticas' : 'Metrics'} onClick={() => selectTab('metrics')}><MetricsIcon /></button>
          <button className="icon-btn" aria-label={language === 'es' ? 'Gestionar tipos de turno' : 'Manage shift types'} onClick={() => setTypesOpen(true)}><TypesIcon /></button>
          <button className="icon-btn" aria-label={language === 'es' ? 'Ajustes' : 'Settings'} onClick={() => setPanel('settings')}><SettingsIcon /></button>
          <button className="icon-btn" id="themeBtn" aria-label={language === 'es' ? 'Cambiar tema' : 'Toggle theme'} onClick={() => update({ settings: { ...data.settings, theme: isDark ? 'light' : 'dark' } })}>
            {isDark ? <SunThemeIcon /> : <MoonThemeIcon />}
          </button>
        </div>
      </header>
      {panel === 'settings' && <SettingsView incomplete={damaged.length > 0} data={data} language={language} isDark={isDark} onSave={update}
        monthCursor={cursor} weekCursor={weekCursor} onRestore={restore} onClose={() => setPanel(null)} onToast={showToast} />}
      {!storageReady && <p role="alert">{language === 'es' ? 'No se pudo iniciar el almacenamiento. Comprueba los permisos y el espacio disponible.' : 'Storage unavailable. Check permissions and available space.'}</p>}
      {storageReady && damaged.length > 0 && <p role="alert">{text.damaged}: {damaged.join(', ')}</p>}
      <main id="view-root" className={view === 'month' ? 'fullbleed' : ''}>
        {view === 'metrics' && (
          <MetricsView data={data} language={language} period={metricsPeriod} onPeriod={setMetricsPeriod} onSave={update} />
        )}
        {view === 'list' && (
          <ListView data={data} language={language} onSave={update} onEdit={edit} onDay={openDay} onToast={showToast}
            query={listQuery} onQuery={setListQuery} showPast={showPast} onTogglePast={() => setShowPast(!showPast)} />
        )}
        {view === 'add' && (
          <AddView data={data} language={language} editing={editing} date={dayCursor} mode={addMode}
            typeId={selectedTypeId} onDate={setDayCursor} onMode={changeMode} onPick={setSelectedTypeId}
            onSave={update} onEdit={edit} onDone={finishAdd} onToast={showToast} />
        )}
        {view === 'month' && (
          <MonthView cursor={cursor} setCursor={setCursor} paint={paint} setPaint={setPaint}
            data={data} language={language} onSave={update} onEdit={edit} onToast={showToast} onDay={openDay} />
        )}
        {view === 'week' && (
          <WeekView data={data} language={language} cursor={weekCursor} setCursor={setWeekCursor} onDay={openDay} />
        )}
        {view === 'day' && (
          <DayView data={data} language={language} date={dayCursor} onDate={setDay}
            onBack={dayOrigin ? () => selectTab(dayOrigin) : undefined}
            onAdd={addFromDay} onTypes={() => setTypesOpen(true)} onSave={update} onToast={showToast} />
        )}
      </main>
      {typesOpen && (
        <TypesView data={data} language={language} onSave={update} onToast={showToast}
          onClose={() => setTypesOpen(false)}
          onDeleted={(id) => {
            if (selectedTypeId === id) setSelectedTypeId('');
            setPaint((ids) => ids?.filter((other) => other !== id) ?? null);
          }} />
      )}
      {toast && createPortal(<div key={toast.id} className="toast">{toast.message}</div>, document.body)}
      <BottomNav labels={text} activeTab={activeTab} onSelect={selectTab} />
    </>
  );
}
