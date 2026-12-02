import { expect, test } from 'bun:test'
import { readOwnReactions } from '../src/lib/liveBlogReactionPrivacy'

test('personal reactions come only from this visitor local storage', () => {
  const storage = { getItem: (key: string) => key === 'own-match' ? '{"entry":["🔥"]}' : null }
  expect(readOwnReactions(storage, 'own-match')).toEqual({ entry: ['🔥'] })
  expect(readOwnReactions(storage, 'another-match')).toEqual({})
  expect(readOwnReactions({ getItem: () => 'invalid' }, 'own-match')).toEqual({})
})