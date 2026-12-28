import { createPortal } from 'react-dom';
import { useLayoutEffect, useEffect, useState } from 'react';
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
import { useAppData } from './useAppData';
import { useAnalytics } from './useAnalytics';
import { useTheme } from './useTheme';
import { BottomNav, type Tab } from './components/BottomNav';
import { MetricsIcon, MoonThemeIcon, SettingsIcon, SunThemeIcon, TypesIcon } from './components/icons';

const TEXT = {
  en: { list: 'List', day: 'Day', week: 'Week', month: 'Month', add: 'Add', title: 'Shift Planner' },
  es: { list: 'Lista', day: 'Día', week: 'Semana', month: 'Mes', add: 'Añadir', title: 'Turno Plan' },
};

export default function App({ storageReady }: { storageReady: boolean }) {
  const { data, damaged, damagedMessage, language, update, backup, restore } = useAppData();
  const isDark = useTheme(data.settings);
  const text = TEXT[language];
  useReminders(data, language);
  const trackView = useAnalytics();

  const [panel, setPanel] = useState<'settings' | null>(null);
  const [metricsPeriod, setMetricsPeriod] = useState<'week' | 'month'>('week');
  const [typesOpen, setTypesOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<Tab | 'metrics'>('month');
  const [listQuery, setListQuery] = useState('');
  const [showPast, setShowPast] = useState(false);
  const [weekCursor, setWeekCursor] = useState(() => new Date());
  const [cursor, setCursor] = useState(() => new Date());
  const [paint, setPaint] = useState<string[] | null>(null);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.title = text.title;
  }, [language, text.title]);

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

  const [dayCursor, setDayCursor] = useState(() => new Date());
  const day = toDateKey(dayCursor);
  const setDay = (key: string) => setDayCursor(new Date(`${key}T00:00`));
  const [dayOrigin, setDayOrigin] = useState<Tab | 'metrics' | null>(null);
  const [addMode, setAddMode] = useState<Editing['kind']>('shift');
  const [selectedTypeId, setSelectedTypeId] = useState('');
  const [returnTab, setReturnTab] = useState<Tab | 'metrics'>('day');

  async function restoreBackup(file: File) {
    if (!await restore(file)) return;
    setPanel(null);
    setEditing(null);
    setPaint(null);
    setSelectedTypeId('');
    setActiveTab('month');
    showToast(language === 'es' ? 'Copia restaurada' : 'Backup restored');
  }

  function navigate(tab: Tab | 'metrics') {
    setActiveTab(tab);
    trackView(tab);
  }

  function openSettings() {
    setPanel('settings');
    trackView('settings');
  }

  function openDay(date: string) {
    setEditing(null);
    setDayOrigin(activeTab);
    setDay(date);
    navigate('day');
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
    navigate(tab);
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
    navigate(returnTab);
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
          <button className="icon-btn" aria-label={language === 'es' ? 'Ajustes' : 'Settings'} onClick={openSettings}><SettingsIcon /></button>
          <button className="icon-btn" id="themeBtn" aria-label={language === 'es' ? 'Cambiar tema' : 'Toggle theme'} onClick={() => update({ settings: { ...data.settings, theme: isDark ? 'light' : 'dark' } })}>
            {isDark ? <SunThemeIcon /> : <MoonThemeIcon />}
          </button>
        </div>
      </header>
      {panel === 'settings' && <SettingsView incomplete={damaged.length > 0} data={data} language={language} isDark={isDark} onSave={update}
        monthCursor={cursor} weekCursor={weekCursor} onBackup={backup} onRestore={restoreBackup} onClose={() => setPanel(null)} onToast={showToast} />}
      {!storageReady && <p role="alert">{language === 'es' ? 'No se pudo iniciar el almacenamiento. Comprueba los permisos y el espacio disponible.' : 'Storage unavailable. Check permissions and available space.'}</p>}
      {storageReady && damaged.length > 0 && <p role="alert">{damagedMessage}: {damaged.join(', ')}</p>}
      <main id="view-root" className={activeTab === 'month' ? 'fullbleed' : ''}>
        {activeTab === 'metrics' && (
          <MetricsView data={data} language={language} period={metricsPeriod} onPeriod={setMetricsPeriod} onSave={update} />
        )}
        {activeTab === 'list' && (
          <ListView data={data} language={language} onSave={update} onEdit={edit} onDay={openDay} onToast={showToast}
            query={listQuery} onQuery={setListQuery} showPast={showPast} onTogglePast={() => setShowPast(!showPast)} />
        )}
        {activeTab === 'add' && (
          <AddView data={data} language={language} editing={editing} date={dayCursor} mode={addMode}
            typeId={selectedTypeId} onDate={setDayCursor} onMode={changeMode} onPick={setSelectedTypeId}
            onSave={update} onEdit={edit} onDone={finishAdd} onToast={showToast} />
        )}
        {activeTab === 'month' && (
          <MonthView cursor={cursor} setCursor={setCursor} paint={paint} setPaint={setPaint}
            data={data} language={language} onSave={update} onEdit={edit} onToast={showToast} onDay={openDay} />
        )}
        {activeTab === 'week' && (
          <WeekView data={data} language={language} cursor={weekCursor} setCursor={setWeekCursor} onDay={openDay} />
        )}
        {activeTab === 'day' && (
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
