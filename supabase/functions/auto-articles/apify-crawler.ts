type Account = { name: 'articles' | 'principal'; key: string; gateway: boolean }
type ReadSecret = (name: string) => string | undefined

export function articleAccounts(read: ReadSecret): Account[] {
  const accounts: Account[] = []
  const articles = read('APIFY_ARTICLES_API_KEY')
  const main = read('APIFY_API_KEY')
  if (articles) accounts.push({ name: 'articles', key: articles, gateway: false })
  if (main) accounts.push({ name: 'principal', key: main, gateway: true })
  return accounts
}

class ApifyError extends Error {
  constructor(public status: number, public details: string) {
    super(`Apify HTTP ${status}: ${details.slice(0, 300)}`)
  }
}

function canFallback(error: unknown) {
  if (!(error instanceof ApifyError)) return false
  if (/project_not_authorized|workspace_not_authorized|lovable_api_key|"type"\s*:\s*"unauthorized"/i.test(error.details)) return false
  return error.status === 401 || error.status === 402 ||
    (error.status === 403 && /credit|quota|limit.exceeded|insufficient.funds|usage.limit/i.test(error.details))
}

export async function crawlArticleTexts(
  urls: string[],
  read: ReadSecret,
  request: typeof fetch = fetch,
) {
  const accounts = articleAccounts(read)
  if (!accounts.length) throw new Error('Aucun compte Apify configuré')
  const body = JSON.stringify({
    startUrls: urls.map((url) => ({ url })),
    crawlerType: 'cheerio', maxCrawlDepth: 0, maxCrawlPages: urls.length,
    saveMarkdown: false, removeCookieWarnings: true,
  })
  let lastError: unknown
  for (const [index, account] of accounts.entries()) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (account.gateway) {
      const lovableKey = read('LOVABLE_API_KEY')
      if (!lovableKey) throw new Error('LOVABLE_API_KEY manquante')
      headers.Authorization = `Bearer ${lovableKey}`
      headers['X-Connection-Api-Key'] = account.key
    } else {
      headers.Authorization = `Bearer ${account.key}`
    }
    const base = account.gateway ? 'https://connector-gateway.lovable.dev/apify' : 'https://api.apify.com/v2'
    try {
      const res = await request(`${base}/acts/apify~website-content-crawler/run-sync-get-dataset-items?timeout=110`, {
        method: 'POST', headers, body,
      })
      if (!res.ok) throw new ApifyError(res.status, await res.text())
      const items = await res.json()
      if (!Array.isArray(items)) throw new Error('Apify : résultat de collecte invalide')
      const texts = new Map<string, { text: string; title: string }>()
      for (const item of items) {
        const value = { text: String(item?.text ?? ''), title: String(item?.metadata?.title ?? '') }
        for (const url of [item?.url, item?.loadedUrl, item?.metadata?.canonicalUrl]) {
          if (typeof url === 'string' && url) texts.set(url, value)
        }
      }
      return { texts, account: account.name, fallbackUsed: index > 0 }
    } catch (error) {
      lastError = error
      if (!canFallback(error) || index === accounts.length - 1) throw error
      console.warn(`Collecte Apify : compte ${account.name} indisponible (${error instanceof ApifyError ? error.status : 'erreur'}), relais vers le compte suivant`)
    }
  }
  throw lastError ?? new Error('Apify : aucun compte disponible')
}