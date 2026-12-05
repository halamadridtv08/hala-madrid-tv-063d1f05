import { expect, test } from 'bun:test';
import { fetchAllRows, articleKeyFromPath, sessionSegments } from '../src/lib/analyticsMetrics';

test('analytics continues beyond 1000 views and 1000 unique visitors', async () => {
  const source = Array.from({ length: 1345 }, (_, id) => ({ id, visitor: `visitor-${id}` }));
  const result = await fetchAllRows(async (from, to) => ({ data: source.slice(from, to + 1), error: null }));
  expect(result.length).toBe(1345);
  expect(new Set(result.map(row => row.visitor)).size).toBe(1345);
});
test('article tracking resolves both slug and legacy article links', () => {
  expect(articleKeyFromPath('/news/real-madrid')).toBe('real-madrid');
  expect(articleKeyFromPath('/article/1234-abcd')).toBe('1234-abcd');
  expect(articleKeyFromPath('/news')).toBeNull();
});
test('a visit resumed hours later is not a 179-minute session', () => {
  expect(sessionSegments([{ ts: 0 }, { ts: 60000 }, { ts: 179 * 60000 }]).map(group => group.length)).toEqual([2, 1]);
});