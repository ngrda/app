import { expect, it } from 'vitest';
import { buildReport, reportRange } from './report';

const month = new Date(2024, 1, 29);
const week = new Date(2026, 11, 31);
const type = { id: 'a', name: 'Night', color: '#334455', start: '22:00', end: '06:00', breakMins: 30, isWork: true, isExtra: false, isVacation: false };
const data = {
  shiftTypes: [type],
  shifts: { '2024-02-29': [{ id: 's', typeId: 'a', notes: 'Ward 2' }] },
  notes: { '2024-02-01': [{ id: 'n', text: 'Call' }], '2024-03-01': [{ id: 'm', text: 'Outside' }] },
};

it('uses the selected week across New Year independently of the month', () => {
  const range = reportRange('weekly', month, week, 'es');
  const cells = range.blocks[0].cells;
  expect(cells).toHaveLength(7);
  expect(cells[0].key).toBe('2026-12-28');
  expect(cells[6].key).toBe('2027-01-03');
  expect(buildReport(data, range).rows).toEqual([]);
});

it('includes only populated days inside the chosen month and deducts breaks overnight', () => {
  const range = reportRange('monthly', month, week, 'es');
  expect(range.label).toBe('Febrero 2024');
  const { rows, total } = buildReport(data, range);
  expect(rows.map(row => row.key)).toEqual(['2024-02-01', '2024-02-29']);
  expect(rows[1].shifts).toEqual([{ type, notes: 'Ward 2' }]);
  expect(total).toBe(7.5);
});

it('counts days of a leap year exactly once across all twelve blocks', () => {
  const range = reportRange('annual', month, week, 'en');
  expect(range.blocks).toHaveLength(12);
  expect(range.blocks.flatMap(b => b.cells.filter(c => !c.outside))).toHaveLength(366);
  const report = buildReport(data, range);
  expect(report.rows).toHaveLength(3);
  expect(report.total).toBe(7.5);
});
