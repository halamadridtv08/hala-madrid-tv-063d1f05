export type LoginResult = { user: { id: string }; session: { access_token: string; refresh_token: string } }
type Dependencies = {
  checkBlocked: () => Promise<boolean>
  verify: () => Promise<LoginResult | null>
  record: (success: boolean) => Promise<void>
  discardSession: () => Promise<void>
}

export async function passwordLogin(deps: Dependencies) {
  const blocked = await deps.checkBlocked()
  const verified = await deps.verify()
  if (!verified) {
    await deps.record(false)
    return { success: false as const, error: 'Connexion impossible. Vérifiez vos identifiants ou réessayez plus tard.' }
  }
  if (blocked) {
    await deps.discardSession()
    return { success: false as const, error: 'Connexion temporairement bloquée. Réessayez dans 15 minutes.' }
  }
  await deps.record(true)
  return { success: true as const, ...verified }
}