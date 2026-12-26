import type { ChangeEvent } from 'react';
import { makeBackup, type AppData } from '../data/storage';
import { toDateKey } from '../domain/calendar';
import { printReport, type Period } from '../printReport';

interface Props {
  data: AppData;
  language: 'en' | 'es';
  isDark: boolean;
  onSave: (changes: Partial<AppData>) => void;
  onRestore: (event: ChangeEvent<HTMLInputElement>) => void;
}

const SIZES = [['sm', 'S'], ['md', 'M'], ['lg', 'L'], ['xl', 'XL']] as const;

export function SettingsView({ data, language, isDark, onSave, onRestore }: Props) {
  const es = language === 'es';
  const { settings } = data;
  const set = (changes: AppData['settings']) => onSave({ settings: { ...settings, ...changes } });

  function download() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([makeBackup(data)], { type: 'application/json' }));
    link.download = `rota-backup-${toDateKey(new Date())}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  const toggle = (options: readonly (readonly [string, string])[], selected: string, pick: (value: string) => void) => (
    <div className="modeToggle">
      {options.map(([value, label]) => (
        <button key={value} className={value === selected ? 'active' : ''} onClick={() => pick(value)}>{label}</button>
      ))}
    </div>
  );

  const wage = (key: 'hourlyWage' | 'extraHourlyWage', label: string) => (
    <label>{label}
      <input type="number" min="0" step="0.01" value={settings[key] ?? ''}
        onChange={(e) => set({ [key]: e.target.value === '' ? null : Number(e.target.value) })} />
    </label>
  );

  async function toggleReminders() {
    if (settings.remindersEnabled) return set({ remindersEnabled: false });
    if ('Notification' in window && (await Notification.requestPermission()) === 'granted') return set({ remindersEnabled: true });
    window.alert(es ? 'Este navegador no permite notificaciones' : 'This browser does not allow notifications');
  }

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div className="section-title">{es ? 'Idioma' : 'Language'}</div>
      {toggle([['es', 'Español'], ['en', 'English']], language, (value) => set({ language: value as 'en' | 'es' }))}
      <div className="section-title">{es ? 'Tema' : 'Theme'}</div>
      {toggle([['light', es ? 'Claro' : 'Light'], ['dark', es ? 'Oscuro' : 'Dark']], isDark ? 'dark' : 'light', (value) => set({ theme: value as 'light' | 'dark' }))}
      <div className="section-title">{es ? 'Tamaño de texto' : 'Text size'}</div>
      {toggle(SIZES, settings.fontSize ?? 'md', (value) => set({ fontSize: value as 'sm' | 'md' | 'lg' | 'xl' }))}
      {wage('hourlyWage', es ? 'Sueldo por hora' : 'Hourly wage')}
      {wage('extraHourlyWage', es ? 'Sueldo por hora extra' : 'Extra hourly wage')}
      <button className="btn" onClick={toggleReminders}>
        {settings.remindersEnabled ? (es ? 'Desactivar recordatorios' : 'Turn reminders off') : es ? 'Activar recordatorios' : 'Turn reminders on'}
      </button>
      <div className="section-title">{es ? 'Exportar a PDF' : 'Export to PDF'}</div>
      <div className="modeToggle">
        {([['week', es ? 'Semana' : 'Week'], ['month', es ? 'Mes' : 'Month'], ['year', es ? 'Año' : 'Year']] as [Period, string][]).map(([period, label]) => (
          <button key={period} onClick={() => {
            if (!printReport(data, period, language)) window.alert(es ? 'Permite las ventanas emergentes' : 'Allow pop-ups');
          }}>{label}</button>
        ))}
      </div>
      <div className="section-title">{es ? 'Datos' : 'Data'}</div>
      <button className="btn btn-primary" onClick={download}>{es ? 'Descargar copia de seguridad' : 'Download backup'}</button>
      <label>{es ? 'Restaurar copia' : 'Restore backup'} <input type="file" accept="application/json" onChange={onRestore} /></label>
    </div>
  );
}
