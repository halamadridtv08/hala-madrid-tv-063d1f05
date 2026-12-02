import { expect, test } from 'bun:test'
import { notificationUrl, scopeNotificationUpdate } from './notification-policy'

test('notification updates are bound to the authenticated moderator', () => {
  const filters: Record<string, string> = {}
  const query = { eq(column: string, value: string) { filters[column] = value; return this } }
  scopeNotificationUpdate(query, 'entity', 'article_published', 'authenticated-moderator')
  expect(filters).toEqual({ entity_id: 'entity', action_type: 'article_published', moderator_id: 'authenticated-moderator' })
})

test('email links reject attribute injection and accept entity UUIDs', () => {
  expect(() => notificationUrl('https://hala-madrid-tv.lovable.app', 'article_published', '" onclick="evil')).toThrow()
  expect(notificationUrl('https://hala-madrid-tv.lovable.app', 'article_published', '00000000-0000-4000-8000-000000000001'))
    .toBe('https://hala-madrid-tv.lovable.app/news/00000000-0000-4000-8000-000000000001')
})