import { expect, test } from 'bun:test'
import { hasCronAuthorization } from './automation-auth'

test('automated paid match sync requires the configured cron secret', () => {
  expect(hasCronAuthorization(new Headers(), 'fixture-secret')).toBe(false)
  expect(hasCronAuthorization(new Headers({ 'x-cron-secret': 'wrong' }), 'fixture-secret')).toBe(false)
  expect(hasCronAuthorization(new Headers({ 'x-cron-secret': 'fixture-secret' }), undefined)).toBe(false)
  expect(hasCronAuthorization(new Headers({ 'x-cron-secret': 'fixture-secret' }), 'fixture-secret')).toBe(true)
})