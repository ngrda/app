import type { AppData } from '../domain/appData';
import { toDateKey } from '../domain/calendar';
import { textColor } from '../domain/colors';
import { buildReport, type ReportRange } from '../domain/report';
import { abbreviation, type ShiftType } from '../domain/shiftMath';
import { NAMES } from '../i18n/dates';

const hours = (type?: ShiftType) => type?.start && type.end ? ` ${type.start}–${type.end}` : '';

export function Report({ data, range, language, page }: {
  data: AppData; range: ReportRange; language: 'es' | 'en'; page: Window;
}) {
  const es = language === 'es';
  const app = es ? 'Turno Plan' : 'Shift Planner';
  const { rows, total } = buildReport(data, range);
  const byDate = new Map(rows.map(row => [row.key, row]));
  const compact = range.period === 'annual';
  const today = toDateKey(new Date());
  const dateLabel = new Intl.DateTimeFormat(language, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const heading = (title: string) => <>
    <div className="label">{title}</div><h1>{app}</h1><p>{range.label}</p>
  </>;

  function dayCell({ key, outside, date }: ReportRange['blocks'][number]['cells'][number]) {
    const row = outside ? undefined : byDate.get(key);
    const types = new Set(row?.shifts.map(shift => shift.type));
    return (
      <td key={key} className={outside ? 'outside' : today === key ? 'today' : ''}>
        <strong>{date.getDate()}</strong>
        {Array.from(types, type => {
          if (!type) return null;
          const color = /^#[0-9a-f]{6}$/i.test(type.color) ? type.color : '#6C5CE7';
          return <span key={type.id} style={{ backgroundColor: color, color: textColor(color) }}>
            {compact ? abbreviation(type.name) : type.name + hours(type)}
          </span>;
        })}
        {row?.notes.slice(0, compact ? 1 : 4).map(note => (
          <div className="note" key={note.id}>{compact && note.text.length > 14 ? note.text.slice(0, 14) + '…' : note.text}</div>
        ))}
      </td>
    );
  }

  return <>
    <header>
      <strong>{app} — {range.label}</strong>
      <button onClick={() => page.print()}>{es ? 'Imprimir / Guardar como PDF' : 'Print / Save as PDF'}</button>
      <button onClick={() => page.close()} aria-label={es ? 'Cerrar' : 'Close'}>×</button>
    </header>
    <section>
      {heading(es ? 'Vista lista' : 'List view')}
      <table className="list"><tbody>
        {rows.map(row => <tr key={row.key}>
          <th>{dateLabel.format(row.date)}</th>
          <td>
            {row.shifts.map(({ type, notes }, index) => <div key={index}>
              <b>{type?.name ?? (es ? 'Turno desconocido' : 'Unknown shift')}</b>
              <time>{hours(type)}</time>
              {notes && <div className="details">{notes}</div>}
            </div>)}
            {row.notes.map(note => <div className="note" key={note.id}>{note.time && note.time + ' '}{note.text}</div>)}
          </td>
        </tr>)}
        {!rows.length && <tr><td>{es ? 'No hay registros en este periodo.' : 'No entries for this period.'}</td></tr>}
      </tbody></table>
      {total > 0 && <h3>{es ? 'Horas totales' : 'Total hours'}: {total.toFixed(1)} h</h3>}
      <footer>{es ? 'Generado el' : 'Generated on'} {new Date().toLocaleDateString(language)}</footer>
    </section>
    <section className={range.period}>
      {heading(es ? 'Vista calendario' : 'Calendar view')}
      <div className="calendar">
        {range.blocks.map(({ title, cells }) => <article key={title}>
          {compact && <h2>{title}</h2>}
          <table>
            <thead><tr>{NAMES[language].days.split(',').map(day => <th key={day}>{day}</th>)}</tr></thead>
            <tbody>{Array.from({ length: cells.length / 7 }, (_, i) =>
              <tr key={i}>{cells.slice(i * 7, i * 7 + 7).map(dayCell)}</tr>)}</tbody>
          </table>
        </article>)}
      </div>
    </section>
  </>;
}
