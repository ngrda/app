import { enableNotifications } from '../notifications';
import { useDialog } from '../components/useDialog';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { BellIcon, BlankCalendarIcon } from '../components/icons';
import type { AppData } from '../domain/appData';

interface Props {
  settings: AppData['settings'];
  language: 'es' | 'en';
  onSave: (changes: Partial<AppData>) => boolean;
  onToast: (message: string) => void;
}

export function Welcome({ settings, language, onSave, onToast }: Props) {
  const [busy, setBusy] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  // Older React saves have the chosen values but no onboarding flags.
  const calendar = !(settings.calendarStyleAsked ?? !!settings.calendarStyle);
  const chooseLanguage = calendar && !settings.language;
  const digest = !(settings.weeklyDigestAsked ?? (settings.weeklyDigestEnabled !== undefined));
  const open = !dismissed && (calendar || digest);
  const es = language === 'es';

  const dialog = useDialog(() => {
    if (chooseLanguage) save({ language });
    setDismissed(true);
  }, open);

  if (!open) return null;

  function save(changes: AppData['settings']) {
    if (!onSave({ settings: { ...settings, ...changes } })) setDismissed(true);
  }

  async function accept() {
    setBusy(true);
    const granted = await enableNotifications();
    save({ weeklyDigestAsked: true, weeklyDigestEnabled: granted, ...(granted && { remindersEnabled: true }) });
    if (!granted) onToast(es ? 'No se pudieron activar los avisos. Revisa los permisos del navegador.'
      : 'Notifications unavailable. Check your browser permissions.');
  }

  return createPortal(
    <div className="overlay welcome">
      <div className="sheet" ref={dialog} tabIndex={-1} role="dialog" lang={chooseLanguage ? 'en' : language} aria-modal="true" aria-labelledby="welcome-title">
        <div className="brand-mark">{calendar ? <BlankCalendarIcon /> : <BellIcon />}</div>
        {chooseLanguage ? <>
          <h2 id="welcome-title">Which language do you prefer?</h2>
          <p>You can change this later in Settings.</p>
          <button key="es" type="button" className="btn btn-ghost" lang="es"
            onClick={() => save({ language: 'es' })}>Español</button>
          <button key="en" type="button" className="btn btn-ghost" lang="en"
            onClick={() => save({ language: 'en' })}>English</button>
        </> : calendar ? <>
          <h2 id="welcome-title">{es ? 'Elige tu estilo de calendario' : 'Pick your calendar style'}</h2>
          <p>{es ? 'Elige la vista de mes que más te guste. Puedes cambiarla en Ajustes.'
            : 'Choose your preferred month view. You can change it later in Settings.'}</p>
          {(['classic', 'bars'] as const).map(calendarStyle => {
            const bars = calendarStyle === 'bars';
            return (
              <button key={calendarStyle} className="cal-style-option" autoFocus={!bars}
                onClick={() => save({ calendarStyle, calendarStyleAsked: true })}>
                <span className="cal-style-preview single" aria-hidden="true">
                  <span className={bars ? 'csp-cell' : 'csp-cell painted'}>
                    <span className="csp-num">14</span>
                    {bars && <><span className="csp-bar" /><span className="csp-bar" /></>}
                  </span>
                </span>
                <span className="cso-text">
                  <span className="cso-label">{bars ? (es ? 'Barras de eventos' : 'Event bars') : (es ? 'Clásico' : 'Classic')}</span>
                  <span className="cso-desc">{bars
                    ? (es ? 'Una barra de color por turno.' : 'One colored bar per shift.')
                    : (es ? 'Casillas de color con una etiqueta corta.' : 'Colored cells with a short label.')}</span>
                </span>
              </button>
            );
          })}
        </> : <>
          <h2 id="welcome-title">{es ? '¿Quieres recibir avisos de tus notas?' : 'Want reminders for your notes?'}</h2>
          <p>{es ? 'Con la app abierta recibirás un resumen cada domingo. También podrás elegir con cuánta antelación recibir un aviso para cada nota.'
            : 'While the app is open, get a summary every Sunday and choose how far in advance to be reminded about individual notes.'}</p>
          <button key="notify" autoFocus className="btn btn-primary" disabled={busy} onClick={accept}>{es ? 'Sí, avísame' : 'Yes, notify me'}</button>
          <button className="btn btn-ghost" disabled={busy} onClick={() => save({ weeklyDigestAsked: true, weeklyDigestEnabled: false })}>
            {es ? 'Ahora no' : 'Not now'}
          </button>
        </>}
      </div>
    </div>, document.getElementById('modal-root')!,
  );
}
