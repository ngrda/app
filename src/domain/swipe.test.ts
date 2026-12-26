import { expect, it } from 'vitest';
import { defaultTypes } from './defaults';
import { swipeStep } from './swipe';

it('detects horizontal swipes only', () => {
  expect(swipeStep(55, 0)).toBe(0);
  expect(swipeStep(-56, 0)).toBe(1);
  expect(swipeStep(60, 40)).toBe(0);
  expect(swipeStep(-100, 10)).toBe(1);
  expect(swipeStep(100, 10)).toBe(-1);
  expect(swipeStep(100, 90)).toBe(0);
});

it('creates the seven example types', () => {
  expect(defaultTypes('es', () => 'x').map((type) => type.name)).toHaveLength(7);
});
