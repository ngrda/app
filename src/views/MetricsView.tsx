import { useState } from 'react';
import type { AppData } from '../data/storage';
import { monthCells } from '../domain/calendar';
import { calculateMetrics, calculatePay } from '../domain/metrics';
import { weekDays } from '../domain/week';

export function MetricsView({ data, language }: { data: AppData; language: 'en' | 'es' }) {
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const es = language === 'es';
  const now = new Date();
  const dates = period === 'week'
    ? weekDays(now).map((day) => day.key)
    : monthCells(now.getFullYear(), now.getMonth()).filter((cell) => !cell.outside).map((cell) => cell.key);
  const totals = calculateMetrics(dates, data.shifts, data.shiftTypes);
  const { hourlyWage, extraHourlyWage } = data.settings;
  const pay = hourlyWage ? calculatePay(totals.regularHours, totals.extraHours, hourlyWage, extraHourlyWage ?? null) : null;

  const cards = [
    [(totals.regularHours + totals.extraHours).toFixed(1), es ? 'Horas' : 'Hours'],
    [totals.daysWorked, es ? 'Días trabajados' : 'Days worked'],
    [totals.offDays, es ? 'Días libres' : 'Days off'],
    [totals.vacationDays, es ? 'Vacaciones' : 'Vacation'],
    ...(pay ? [[pay.regular.toFixed(2), es ? 'Sueldo normal' : 'Regular pay'], [pay.extra.toFixed(2), es ? 'Sueldo extra' : 'Extra pay']] : []),
  ];

  return (
    <>
      <div className="modeToggle">
        <button className={period === 'week' ? 'active' : ''} onClick={() => setPeriod('week')}>{es ? 'Esta semana' : 'This week'}</button>
        <button className={period === 'month' ? 'active' : ''} onClick={() => setPeriod('month')}>{es ? 'Este mes' : 'This month'}</button>
      </div>
      <div className="stat-grid">
        {cards.map(([value, label]) => (
          <div key={label} className="stat-card">
            <div className="big-num">{value}</div>
            <div className="lab">{label}</div>
          </div>
        ))}
      </div>
    </>
  );
}
