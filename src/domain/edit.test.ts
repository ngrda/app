import { expect, it } from 'vitest';
import { remove, upsert } from './edit';

const map = { a: [{ id: '1', text: 'old' }] };

it('edits in place, moves between days and removes empty days', () => {
  expect(upsert(map, 'a', { id: '1', text: 'new' })).toEqual({ a: [{ id: '1', text: 'new' }] });
  expect(upsert(map, 'b', { id: '1', text: 'old' }, 'a')).toEqual({ b: [{ id: '1', text: 'old' }] });
  expect(remove(map, 'a', '1')).toEqual({});
});
