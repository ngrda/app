import { useDialog } from '../components/useDialog';
import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ExtraWageIcon, WageIcon } from '../components/icons';
import { parseWage } from '../domain/metrics';
import { METRICS } from '../i18n/metrics';

interface Props {
  language: 'es' | 'en';
  extra: boolean;
  value?: number | null;
  onDismiss: () => void;
  onAnswer: (value: number | null) => void;
}

export function WagePrompt({ language, extra, value, onDismiss, onAnswer }: Props) {
  const t = METRICS[language];
  const dialog = useDialog(onDismiss);
  const input = useRef<HTMLInputElement>(null);
  const title = extra ? t.extra_wage_onboarding_title : t.wage_onboarding_title;

  useLayoutEffect(() => {
    const timer = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 60);
    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  return createPortal(
    <div className="overlay" style={{ alignItems: 'center' }}>
      <div className="sheet" ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} style={{
        borderRadius: 24, maxWidth: 400, textAlign: 'center', padding: '32px 24px calc(28px + var(--safe-bottom))',
      }}>
        <div className="brand-mark" style={{ margin: '0 auto 16px', width: 44, height: 44 }}>
          {extra ? <ExtraWageIcon /> : <WageIcon />}
        </div>
        <h2 style={{ justifyContent: 'center', marginBottom: 6 }}>{title}</h2>
        <div className="text-muted" style={{ fontSize: 'calc(13.5px * var(--fs-mult, 1))', marginBottom: 20, lineHeight: 1.5 }}>
          {extra ? t.extra_wage_onboarding_sub : t.wage_onboarding_sub}
        </div>
        <input ref={input} type="number" inputMode="decimal" step="0.01" min="0"
          id={extra ? 'extraWageOnboardingInput' : 'wageOnboardingInput'}
          placeholder={extra ? t.extra_wage_input_placeholder : t.wage_input_placeholder} defaultValue={value ?? ''}
          style={{ marginBottom: 18, textAlign: 'center', fontSize: 'max(var(--field-min-size, 0px), 17px * var(--fs-mult, 1))', fontWeight: 700 }} />
        <div className="btn-row" style={{ flexDirection: 'column', gap: 10 }}>
          <button className="btn btn-primary" onClick={() => onAnswer(parseWage(input.current?.value ?? ''))}>
            {extra ? t.extra_wage_save_btn : t.wage_save_btn}
          </button>
          <button className="btn btn-ghost" onClick={() => onAnswer(null)}>
            {extra ? t.extra_wage_skip_btn : t.wage_skip_btn}
          </button>
        </div>
      </div>
    </div>,
    document.getElementById('modal-root')!,
  );
}
