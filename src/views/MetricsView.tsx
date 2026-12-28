import { WageField } from '../components/WageField';
import { useState, type ReactNode } from 'react';
import type { AppData } from '../domain/appData';
import { monthCells } from '../domain/calendar';
import { calculateMetrics, calculatePay } from '../domain/metrics';
import { weekDays } from '../domain/week';
import { METRICS } from '../i18n/metrics';
import { WagePrompt } from './WagePrompt';

type Period = 'week' | 'month';
type Rate = 'hourlyWage' | 'extraHourlyWage';

interface Props {
  data: AppData;
  language: 'en' | 'es';
  period: Period;
  onPeriod: (period: Period) => void;
  onSave: (changes: Partial<AppData>) => boolean;
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="stat-card">
      <div className="lab">{label}</div>
      <div className="big-num">{children}</div>
    </div>
  );
}

export function MetricsView({ data, language, period, onPeriod, onSave }: Props) {
  const t = METRICS[language];
  const [prompt, setPrompt] = useState<Rate | null>(() => data.settings.wageAsked ? null : 'hourlyWage');
  // The original leaves the initial metrics visible behind both prompts.
  const [initialSettings] = useState(data.settings);
  const { hourlyWage, extraHourlyWage } = prompt ? initialSettings : data.settings;
  const now = new Date();
  const dates = period === 'week'
    ? weekDays(now).map((day) => day.key)
    : monthCells(now.getFullYear(), now.getMonth()).filter((cell) => !cell.outside).map((cell) => cell.key);
  const totals = calculateMetrics(dates, data.shifts, data.shiftTypes);
  const pay = hourlyWage == null ? null : calculatePay(totals.regularHours, totals.extraHours, hourlyWage, extraHourlyWage ?? null);
  const workTypes = data.shiftTypes.filter((type) => type.isWork);
  const maxHours = Math.max(1, ...totals.hoursByType.values());

  function saveRate(rate: Rate, value: number | null) {
    const asked = rate === 'hourlyWage' ? 'wageAsked' : 'extraWageAsked';
    return onSave({ settings: { ...data.settings, [rate]: value, [asked]: true } });
  }

  return (
    <>
      <div className="section-title" style={{ marginTop: 0 }}>{t.metrics_title}</div>
      <div className="modeToggle">
        <button className={period === 'week' ? 'active' : ''} onClick={() => onPeriod('week')}>{t.this_week}</button>
        <button className={period === 'month' ? 'active' : ''} onClick={() => onPeriod('month')}>{t.this_month}</button>
      </div>
      <div className="stat-grid">
        <Stat label={t.hours_worked}>
          {totals.totalHours.toFixed(1)}<span style={{ fontSize: 'calc(14px * var(--fs-mult, 1))', color: 'var(--text-muted)' }}> h</span>
        </Stat>
        <Stat label={t.days_worked}>{totals.daysWorked}</Stat>
        <Stat label={t.off_days}>{totals.offDays}</Stat>
        <Stat label={t.vacation_days}>{totals.vacationDays}</Stat>
      </div>
      {pay && <>
        <div className="section-title">{t.earnings_title}</div>
        <div className="stat-grid">
          <Stat label={t.regular_earnings}>{pay.regular.toFixed(2)}</Stat>
          {totals.extraHours > 0 && <Stat label={t.extra_earnings}>{pay.extra.toFixed(2)}</Stat>}
          <Stat label={t.total_earnings}>{pay.total.toFixed(2)}</Stat>
        </div>
        {extraHourlyWage == null && totals.extraHours > 0 && (
          <div className="text-muted" style={{ fontSize: 'calc(12px * var(--fs-mult, 1))', margin: '-6px 2px 6px' }}>
            {t.extra_wage_uses_regular}
          </div>
        )}
      </>}
      <div className="section-title">{t.hours_by_type}</div>
      <div className="card">
        {workTypes.map((type) => {
          const hours = totals.hoursByType.get(type.id) ?? 0;
          return (
            <div className="bar-row" key={type.id}>
              <div className="bar-key">{type.name}</div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(hours / maxHours * 100).toFixed(0)}%`, background: type.color }} />
              </div>
              <div className="bar-val">{`${hours.toFixed(1)}h`}</div>
            </div>
          );
        })}
        {!workTypes.length && <div className="text-muted" style={{ fontSize: 'calc(13.5px * var(--fs-mult, 1))' }}>{t.no_hours_logged}</div>}
      </div>
      <div className="section-title">{t.wage_settings_section}</div>
      <div className="card">
        <div className="text-muted" style={{ fontSize: 'calc(12.5px * var(--fs-mult, 1))', marginBottom: 12, lineHeight: 1.4 }}>
          {t.wage_settings_hint}
        </div>
        <div style={{ marginBottom: 10 }}>
          <WageField label={t.hourly_wage_label} value={hourlyWage} onCommit={(value) => saveRate('hourlyWage', value)} />
        </div>
        <div>
          <WageField label={t.extra_hourly_wage_label} value={extraHourlyWage} onCommit={(value) => saveRate('extraHourlyWage', value)} />
        </div>
      </div>
      {prompt && (
        <WagePrompt key={prompt} language={language} extra={prompt === 'extraHourlyWage'} value={data.settings[prompt]}
          onDismiss={() => setPrompt(null)}
          onAnswer={(value) => {
            if (saveRate(prompt, value)) {
              setPrompt(prompt === 'hourlyWage' && !data.settings.extraWageAsked ? 'extraHourlyWage' : null);
            }
          }} />
      )}
    </>
  );
}
