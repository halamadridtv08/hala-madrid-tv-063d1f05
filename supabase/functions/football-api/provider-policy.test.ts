import { expect, test } from 'bun:test'
import { fetchPaidData } from './provider-policy'

test('public match statistics never spend provider credits on cache misses', async () => {
  let calls = 0
  const request = async () => { calls++; return { response: ['provider-result'] } }
  expect(await fetchPaidData(false, request, { response: [] })).toEqual({ response: [] })
  expect(calls).toBe(0)
  expect(await fetchPaidData(true, request, { response: [] })).toEqual({ response: ['provider-result'] })
  expect(calls).toBe(1)
})