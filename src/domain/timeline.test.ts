import { expect, it } from 'vitest';
import { formatLeadTime, timelineBlock, timelineTop, toMinutes } from './timeline';

it('places a shift and cuts overnight ones at midnight', () => {
  expect(timelineBlock('09:00', '17:00')).toEqual({ top: 504, height: 446 });
  expect(timelineBlock('22:00', '06:00')).toEqual({ top: 1232, height: 110 });
});

it('aligns timed notes and short shifts with the hour grid', () => {
  expect(timelineTop(toMinutes('14:30'))).toBe(812);
  expect(timelineBlock('14:30', '14:45')).toEqual({ top: 812, height: 30 });
  expect(timelineBlock('00:00', '00:00')).toEqual({ top: 0, height: 1342 });
});

it('formats reminder badges with the original minute precision', () => {
  expect(formatLeadTime(0.5)).toBe('30m');
  expect(formatLeadTime(2)).toBe('2h');
  expect(formatLeadTime(1 + 5 / 60)).toBe('1h05');
});
