import { expect, test } from 'bun:test';
import { playerPortrait, teamColorToken } from '../src/lib/matchPresentation';

test('Real Madrid keeps its white identity at home and away', () => {
  expect(['Real Madrid', 'Deportivo Alavés'].map(teamColorToken)).toEqual(['madrid', 'blue']);
  expect(['Deportivo Alavés', 'Real Madrid'].map(teamColorToken)).toEqual(['blue', 'madrid']);
});
test('events never fall back to the full-body squad picture', () => {
  const player = { image_url: 'squad.webp', formation_image_url: 'portrait.webp', profile_image_url: null };
  expect(playerPortrait(player)).toBe('portrait.webp');
  expect(playerPortrait({ ...player, formation_image_url: null })).toBeNull();
});