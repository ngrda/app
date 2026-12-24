import { useEffect, useState } from 'react';
import { BottomNav, type Tab } from './components/BottomNav';
import { MetricsIcon, MoonThemeIcon, SettingsIcon, SunThemeIcon, TypesIcon } from './components/icons';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('month');
  const [isDark, setIsDark] = useState(true);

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
          <h1>Turno Plan</h1>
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
      <main id="view-root" />
      <BottomNav activeTab={activeTab} onSelect={setActiveTab} />
    </>
  );
}
