import { expect, test } from 'bun:test'
import { verifiedSessionId } from './session-policy'

test('verification records require a validated session identifier, not just a user id', () => {
  expect(verifiedSessionId({ sub: 'user' })).toBeNull()
  expect(verifiedSessionId({ session_id: 'invalid' })).toBeNull()
  expect(verifiedSessionId({ sub: 'user', session_id: '00000000-0000-4000-8000-000000000002' }))
    .toBe('00000000-0000-4000-8000-000000000002')
})