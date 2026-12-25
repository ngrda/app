import { expect, it } from 'vitest';
import { timelineBlock } from './timeline';

it('places a shift and cuts overnight ones at midnight', () => {
  expect(timelineBlock('09:00', '17:00')).toEqual({ top: 504, height: 446 });
  expect(timelineBlock('22:00', '06:00')).toEqual({ top: 1232, height: 110 });
});
