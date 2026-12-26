import type { AppData } from './data/storage';
import { datesBetween } from './domain/bulk';
import { monthCells, toDateKey } from './domain/calendar';
import { buildReport } from './domain/report';
import { weekDays } from './domain/week';

export type Period = 'week' | 'month' | 'year';

function periodDates(period: Period, now: Date) {
  if (period === 'week') return weekDays(now).map((day) => day.key);
  if (period === 'year') return datesBetween(toDateKey(new Date(now.getFullYear(), 0, 1)), toDateKey(new Date(now.getFullYear(), 11, 31)));
  return monthCells(now.getFullYear(), now.getMonth()).filter((cell) => !cell.outside).map((cell) => cell.key);
}

// Text is added with textContent, so names and notes are never read as HTML.
export function printReport(data: AppData, period: Period, language: 'en' | 'es') {
  const page = window.open('', '_blank');
  if (!page) return false;
  const { rows, total } = buildReport(data, periodDates(period, new Date()));
  const add = (parent: HTMLElement, tag: string, text = '') => {
    const element = parent.appendChild(page.document.createElement(tag));
    element.textContent = text;
    return element;
  };
  add(page.document.head, 'style', 'body{font-family:sans-serif}table{width:100%;border-collapse:collapse}td,th{border:1px solid #999;padding:6px;text-align:left}');
  add(page.document.body, 'h1', 'Turno Plan');
  const table = add(page.document.body, 'table');
  const headings = language === 'es' ? ['Fecha', 'Turnos', 'Horas', 'Notas'] : ['Date', 'Shifts', 'Hours', 'Notes'];
  const head = add(table, 'tr');
  headings.forEach((heading) => add(head, 'th', heading));
  for (const row of rows) {
    const line = add(table, 'tr');
    [row.date, row.shifts, row.hours.toFixed(1), row.notes].forEach((value) => add(line, 'td', value));
  }
  add(page.document.body, 'p', `Total: ${total.toFixed(1)} h`);
  page.focus();
  page.print();
  return true;
}
