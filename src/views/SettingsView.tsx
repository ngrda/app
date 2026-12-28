import { enableNotifications } from '../notifications';
import { useRef } from 'react';
import { Sheet } from '../components/Sheet';
import { WageField } from '../components/WageField';
import type { AppData } from '../domain/appData';
import { toDateKey } from '../domain/calendar';
import { METRICS } from '../i18n/metrics';
import { reportRange } from '../domain/report';
import { printReport } from '../printReport';

interface Props {
  data: AppData;
  incomplete: boolean;
  language: 'en' | 'es';
  monthCursor: Date;
  weekCursor: Date;
  isDark: boolean;
  onSave: (changes: Partial<AppData>) => boolean;
  onBackup: () => string;
  onRestore: (file: File) => void;
  onClose: () => void;
  onToast: (message: string) => void;
}

export function SettingsView({ data, incomplete, language, monthCursor, weekCursor, isDark, onSave, onBackup, onRestore, onClose, onToast }: Props) {
  const es = language === 'es';
  const title = es ? 'Ajustes' : 'Settings';
  const { settings } = data;
  const set = (changes: AppData['settings']) => onSave({ settings: { ...settings, ...changes } });
  const file = useRef<HTMLInputElement>(null);
  const period = settings.exportPeriod ?? 'monthly';
  const range = reportRange(period, monthCursor, weekCursor, language);
  const wages = METRICS[language];

  function download() {
    if (incomplete && !window.confirm(es
      ? 'No se pudieron leer todos los datos. ¿Descargar una copia parcial con los datos disponibles?'
      : 'Some data could not be read. Download a partial backup of the available data?')) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([onBackup()], { type: 'application/json' }));
    link.download = `rota-backup-${incomplete ? 'partial-' : ''}${toDateKey(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  }

  function clearShifts() {
    const question = es
      ? '¿Borrar todos los turnos asignados? Se conservarán las notas y los tipos de turno.'
      : 'Delete all assigned shifts? Notes and shift types will be kept.';
    if (window.confirm(question) && onSave({ shifts: {} })) {
      onClose();
      onToast(es ? 'Turnos eliminados' : 'Shifts deleted');
    }
  }

  function toggle<T extends string>(label: string, selected: T, options: [T, string][], pick: (value: T) => void, hint?: string) {
    return (
      <div className="field">
        <label>{label}</label>
        {hint && <div className="text-muted" style={{ fontSize: 'calc(12.5px * var(--fs-mult, 1))', marginBottom: 8, lineHeight: 1.4 }}>{hint}</div>}
        <div className="modeToggle" role="group" aria-label={label}>
          {options.map(([value, name]) => (
            <button key={value} className={value === selected ? 'active' : ''} aria-pressed={value === selected}
              onClick={() => pick(value)}>{name}</button>
          ))}
        </div>
      </div>
    );
  }

  function notification(key: 'remindersEnabled' | 'weeklyDigestEnabled', hint: string, enable: string, disable: string) {
    async function change() {
      if (settings[key]) return set({ [key]: false });
      if (await enableNotifications()) return set({ [key]: true });
      window.alert(es ? 'No se pudieron activar las notificaciones en este navegador.' : 'Could not enable notifications in this browser.');
    }
    return (
      <div className="card">
        <p>{hint}</p>
        <button className={settings[key] ? 'btn btn-ghost' : 'btn btn-primary'} onClick={change}>
          {settings[key] ? disable : enable}
        </button>
      </div>
    );
  }

  return (
    <Sheet language={language} title={title} onClose={onClose}>
      <div className="settings">
        <h2>{title}</h2>
        {toggle(es ? 'Idioma' : 'Language', language, [['es', 'Español'], ['en', 'English']], language => set({ language }))}
        {toggle(es ? 'Apariencia' : 'Appearance', isDark ? 'dark' : 'light',
          [['light', es ? 'Claro' : 'Light'], ['dark', es ? 'Oscuro' : 'Dark']], theme => set({ theme }))}
        {toggle(es ? 'Tamaño de texto' : 'Text size', settings.fontSize ?? 'md',
          [['sm', 'S'], ['md', 'M'], ['lg', 'L'], ['xl', 'XL']], fontSize => set({ fontSize }))}
        {toggle(es ? 'Estilo de calendario' : 'Calendar style', settings.calendarStyle ?? 'classic',
          [['classic', es ? 'Clásico' : 'Classic'], ['bars', es ? 'Barras de eventos' : 'Event bars']], calendarStyle => set({ calendarStyle, calendarStyleAsked: true }),
          es ? 'Elige cómo se ve tu vista de mes. Puedes cambiarlo cuando quieras.' : 'Choose how your month view looks. You can change this anytime.')}

        <div className="section-title">{es ? 'Recordatorios' : 'Reminders'}</div>
        {notification('remindersEnabled',
          es ? 'Al añadir una nota puedes elegir que te avisemos con las horas de antelación que quieras. Solo funciona mientras esta app esté abierta en tu móvil — no puede despertar el móvil por sí sola.'
            : 'When you add a note, you can choose to be notified a custom number of hours before it. Only works while this app is open on your phone — it cannot wake your phone up on its own.',
          es ? 'Activar avisos de notas' : 'Enable note reminders', es ? 'Desactivar recordatorios' : 'Disable reminders')}
        <div className="section-title">{es ? 'Resumen semanal' : 'Weekly summary'}</div>
        {notification('weeklyDigestEnabled',
          es ? 'Cada domingo, con la app abierta, recibirás un resumen de tus notas hasta el sábado.'
            : 'Every Sunday while the app is open, get a summary of your notes through Saturday.',
          es ? 'Activar resumen semanal' : 'Enable weekly summary', es ? 'Desactivar resumen semanal' : 'Disable weekly summary')}

        <div className="section-title">{wages.wage_settings_section}</div>
        <div className="card">
          <WageField label={wages.hourly_wage_label} value={settings.hourlyWage}
            onCommit={hourlyWage => set({ hourlyWage, wageAsked: true })} />
          <WageField label={wages.extra_hourly_wage_label} value={settings.extraHourlyWage}
            onCommit={extraHourlyWage => set({ extraHourlyWage, extraWageAsked: true })} />
        </div>
        <div className="section-title">{es ? 'Exportar a PDF' : 'Export to PDF'}</div>
        <div className="card">
          {toggle(es ? 'Periodo' : 'Period', period,
            [['weekly', es ? 'Semana' : 'Week'], ['monthly', es ? 'Mes' : 'Month'], ['annual', es ? 'Año' : 'Year']],
            exportPeriod => set({ exportPeriod }))}
          <p aria-live="polite">{range.label}</p>
          <button className="btn btn-primary" onClick={() => {
            if (!printReport(data, range, language)) window.alert(es ? 'Permite las ventanas emergentes' : 'Allow pop-ups');
          }}>{es ? 'Exportar a PDF' : 'Export to PDF'}</button>
        </div>
        <div className="section-title">{es ? 'Datos' : 'Data'}</div>
        <div className="card">
          <p>{es ? 'Guarda una copia de tus turnos, tipos, notas y ajustes en formato JSON.'
            : 'Back up your shifts, shift types, notes and settings as JSON.'}</p>
          <div className="settings-actions">
            <button className="btn btn-primary" onClick={download}>{es ? 'Descargar copia' : 'Download backup'}</button>
            <button className="btn btn-ghost" onClick={() => file.current?.click()}>{es ? 'Restaurar copia' : 'Restore backup'}</button>
          </div>
          <input hidden ref={file} type="file" accept=".json,application/json" onChange={(event) => {
            const selected = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (selected) onRestore(selected);
          }} />
        </div>
        <button className="btn btn-danger" onClick={clearShifts}>{es ? 'Borrar los turnos asignados' : 'Delete assigned shifts'}</button>
      </div>
    </Sheet>
  );
}
