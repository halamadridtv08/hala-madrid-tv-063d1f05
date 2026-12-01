export function matchAccounts(read: (name: string) => string | undefined) {
  return [
    { name: 'principal', key: read('APIFY_API_KEY'), gateway: true },
    { name: 'articles', key: read('APIFY_ARTICLES_API_KEY'), gateway: false },
  ].filter((account): account is { name: string; key: string; gateway: boolean } => Boolean(account.key));
}

export function canSwitchAccount(message: string) {
  // A blocked Actor or a gateway project authorization error is not an account quota failure.
  if (/project_not_authorized|workspace_not_authorized|lovable_api_key|"type"\s*:\s*"unauthorized"/i.test(message)) return false;
  return /\[401\]|\[402\]|payment|credit|quota|limit exceeded|insufficient funds/i.test(message);
}

export function isProtectedSquad(team: { name?: unknown; is_own_team?: boolean; teamId?: unknown }) {
  const name = String(team.name ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return team.is_own_team === true || Number(team.teamId) === 8633 || /\breal\s+madrid\b/.test(name);
}

export function flashscoreEnabled(value: unknown) {
  // Fail closed if the setting cannot be read.
  return value === 'true';
}