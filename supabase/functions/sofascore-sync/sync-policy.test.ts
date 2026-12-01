import { describe, expect, test } from 'bun:test';
import { canSwitchAccount, flashscoreEnabled, isProtectedSquad, matchAccounts } from './sync-policy';

describe('match scraping rules', () => {
  test('reuses the existing articles account as backup, not a third key', () => {
    const values: Record<string, string> = { APIFY_API_KEY: 'main-fixture', APIFY_ARTICLES_API_KEY: 'article-fixture', APIFY_API_KEY_BACKUP: 'unused-fixture' };
    expect(matchAccounts((name) => values[name])).toEqual([
      { name: 'principal', key: 'main-fixture', gateway: true },
      { name: 'articles', key: 'article-fixture', gateway: false },
    ]);
  });
  test('stopped Flashscore cannot run, including unreadable settings', () => {
    expect(flashscoreEnabled('false')).toBe(false);
    expect(flashscoreEnabled(undefined)).toBe(false);
    expect(flashscoreEnabled('true')).toBe(true);
  });
  test('Real Madrid squads are protected by ID, name and ownership', () => {
    expect(isProtectedSquad({ teamId: 8633 })).toBe(true);
    expect(isProtectedSquad({ name: 'Real Madrid' })).toBe(true);
    expect(isProtectedSquad({ name: 'Renamed club', is_own_team: true })).toBe(true);
    expect(isProtectedSquad({ teamId: 9906, name: 'Atlético Madrid', is_own_team: false })).toBe(false);
  });
  test('billing failure switches accounts but Actor policy and gateway errors do not', () => {
    expect(canSwitchAccount('Apify [402]: credits exhausted')).toBe(true);
    expect(canSwitchAccount('Apify [403]: actor access denied')).toBe(false);
    expect(canSwitchAccount('Apify [401]: {"type":"unauthorized"}')).toBe(false);
  });
});