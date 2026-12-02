import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

// Only the public project URL and publishable key are read; no private credentials are used.
const env = Object.fromEntries(readFileSync('.env', 'utf8').split('\n').flatMap((line) => {
  const match = line.match(/^(VITE_SUPABASE_URL|VITE_SUPABASE_PUBLISHABLE_KEY)=["']?(.*?)["']?$/)
  return match ? [[match[1], match[2]]] : []
}))
const headers = { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_PUBLISHABLE_KEY}`, 'Content-Type': 'application/json' }

for (const [rpc, input] of [
  ['get_encryption_key', {}],
  ['get_admin_emails', {}],
  ['check_login_blocked', { p_email: 'security-check-invalid@example.invalid' }],
  ['check_rate_limit', { p_identifier: 'security-check', p_action: 'test' }],
] as const) {
  test(`anonymous callers cannot execute ${rpc}`, async () => {
    const response = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/rpc/${rpc}`, {
      method: 'POST', headers, body: JSON.stringify(input),
    })
    expect([401, 403, 404]).toContain(response.status)
  })
}