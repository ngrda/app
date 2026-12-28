import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ExtraWageIcon, WageIcon } from '../components/icons';
import { parseWage } from '../domain/metrics';
import { METRICS } from '../i18n/metrics';

interface Props {
  language: 'es' | 'en';
  extra: boolean;
  value?: number | null;
  onAnswer: (value: number | null) => void;
}

export function WagePrompt({ language, extra, value, onAnswer }: Props) {
  const t = METRICS[language];
  const input = useRef<HTMLInputElement>(null);
  const title = extra ? t.extra_wage_onboarding_title : t.wage_onboarding_title;

  useLayoutEffect(() => {
    document.documentElement.classList.add('modal-open');
    document.body.classList.add('modal-open');
    const timer = window.setTimeout(() => input.current?.focus(), 60);
    return () => {
      window.clearTimeout(timer);
      document.documentElement.classList.remove('modal-open');
      document.body.classList.remove('modal-open');
    };
  }, []);

  return createPortal(
    <div className="overlay" style={{ alignItems: 'center' }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} style={{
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
          style={{ marginBottom: 18, textAlign: 'center', fontSize: 'calc(17px * var(--fs-mult, 1))', fontWeight: 700 }} />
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
