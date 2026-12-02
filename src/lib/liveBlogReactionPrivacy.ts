export type OwnReactions = Record<string, string[]>

export function readOwnReactions(storage: Pick<Storage, 'getItem'>, key: string): OwnReactions {
  try {
    const value: unknown = JSON.parse(storage.getItem(key) ?? '{}')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    return Object.fromEntries(Object.entries(value).filter(([, emojis]) =>
      Array.isArray(emojis) && emojis.every((emoji) => typeof emoji === 'string'),
    ))
  } catch { return {} }
}