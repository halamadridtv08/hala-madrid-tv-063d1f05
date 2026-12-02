import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3.23.8'
import { passwordLogin } from './login-policy.ts'

const inputSchema = z.object({ email: z.string().email().max(255), password: z.string().min(1).max(1024) })
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée' }, 405)
  try {
    const input = inputSchema.safeParse(await req.json())
    if (!input.success) return json({ success: false, error: 'Identifiants invalides' }, 400)
    const url = Deno.env.get('SUPABASE_URL')
    const anon = Deno.env.get('SUPABASE_ANON_KEY')
    const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!url || !anon || !service) return json({ error: 'Connexion indisponible' }, 503)
    const auth = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } })
    const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } })
    const email = input.data.email.trim().toLowerCase()
    // Never accept a client-selected IP or return another account's counters.
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null
    const result = await passwordLogin({
      checkBlocked: async () => {
        const { data, error } = await admin.rpc('check_login_blocked', { p_email: email, p_ip_address: ip })
        if (error) throw new Error('Lockout check unavailable')
        return data?.[0]?.is_blocked === true
      },
      verify: async () => {
        const { data, error } = await auth.auth.signInWithPassword({ email, password: input.data.password })
        if (error || !data.user || !data.session) return null
        return { user: data.user, session: data.session }
      },
      record: async (success) => {
        const { error } = await admin.rpc('log_login_attempt', { p_email: email, p_success: success, p_ip_address: ip, p_user_agent: req.headers.get('user-agent')?.slice(0, 500) ?? '' })
        if (error) console.error('Login audit unavailable')
      },
      discardSession: async () => { await auth.auth.signOut({ scope: 'local' }) },
    })
    return json(result)
  } catch {
    return json({ success: false, error: 'Connexion indisponible. Réessayez plus tard.' })
  }
})