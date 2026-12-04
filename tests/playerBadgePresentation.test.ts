import { expect, test } from 'bun:test';
import { dismissalBadges, ratingTone, substitutionDirection } from '../src/lib/playerBadgePresentation';

test('green entry arrow and red exit arrow remain distinct', () => {
  expect(substitutionDirection(false)).toBe('in');
  expect(substitutionDirection(true)).toBe('out');
});
test('a second yellow represents one yellow/red dismissal, not a separate direct red', () => {
  expect(dismissalBadges(['yellow', 'second_yellow', 'red'])).toEqual(['second_yellow']);
  expect(dismissalBadges(['red'])).toEqual(['red']);
});
test('best-player ratings are blue regardless of the ordinary rating band', () => {
  expect(ratingTone(9.5, true)).toBe('star');
  expect(ratingTone(7.2, false)).toBe('high');
  expect(ratingTone(6.9, false)).toBe('low');
});