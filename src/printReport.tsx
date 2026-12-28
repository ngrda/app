import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import type { AppData } from './domain/appData';
import type { ReportRange } from './domain/report';
import { Report } from './views/Report';
import css from './styles/report.css?inline';

export function printReport(data: AppData, range: ReportRange, language: 'en' | 'es') {
  const page = window.open('', '_blank');
  if (!page) return false;
  const doc = page.document;
  doc.documentElement.lang = language;
  doc.title = (language === 'es' ? 'Turno Plan' : 'Shift Planner') + ' — ' + range.label;
  doc.head.appendChild(doc.createElement('style')).textContent = css;
  const root = createRoot(doc.body.appendChild(doc.createElement('main')));
  flushSync(() => root.render(<Report data={data} range={range} language={language} page={page} />));
  page.focus();
  page.setTimeout(() => page.print(), 350);
  return true;
}
