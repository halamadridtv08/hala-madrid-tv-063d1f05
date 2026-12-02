import { expect, test } from 'bun:test'
import { passwordLogin } from './login-policy'

test('invalid credentials cannot distinguish another account lockout status', async () => {
  const deps = { verify: async () => null, record: async () => {}, discardSession: async () => {} }
  expect(await passwordLogin({ ...deps, checkBlocked: async () => true }))
    .toEqual(await passwordLogin({ ...deps, checkBlocked: async () => false }))
})

test('blocked valid account receives no session and its new session is discarded', async () => {
  let discarded = false
  const result = await passwordLogin({
    checkBlocked: async () => true,
    verify: async () => ({ user: { id: 'fixture' }, session: { access_token: 'fixture', refresh_token: 'fixture' } }),
    record: async () => {}, discardSession: async () => { discarded = true },
  })
  expect(result.success).toBe(false)
  expect(result).not.toHaveProperty('session')
  expect(discarded).toBe(true)
})

test('verified unblocked credentials retain the active session needed for 2FA', async () => {
  const result = await passwordLogin({
    checkBlocked: async () => false,
    verify: async () => ({ user: { id: 'fixture' }, session: { access_token: 'fixture', refresh_token: 'fixture' } }),
    record: async () => {}, discardSession: async () => { throw new Error('must retain session') },
  })
  expect(result.success).toBe(true)
  expect(result).toHaveProperty('session')
})