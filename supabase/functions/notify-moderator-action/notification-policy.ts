export const isEntityId = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)

export function notificationUrl(base: string, action: string, entityId: unknown) {
  if (!isEntityId(entityId)) throw new Error('Invalid entity_id')
  return action === 'article_published'
    ? `${base}/news/${encodeURIComponent(entityId)}`
    : `${base}/admin?tab=flash-news`
}

export function scopeNotificationUpdate<T extends { eq: (column: string, value: string) => T }>(
  query: T, entityId: string, action: string, moderatorId: string,
): T {
  return query.eq('entity_id', entityId).eq('action_type', action).eq('moderator_id', moderatorId)
}