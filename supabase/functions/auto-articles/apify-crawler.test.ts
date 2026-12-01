import { describe, expect, test } from 'bun:test'
import { articleAccounts, crawlArticleTexts } from './apify-crawler'

const secrets: Record<string, string> = {
  APIFY_ARTICLES_API_KEY: 'article-fixture', APIFY_API_KEY: 'main-fixture', LOVABLE_API_KEY: 'gateway-fixture',
}
const read = (name: string) => secrets[name]
const urls = ['https://example.com/real-madrid']
const success = () => Response.json([{ url: urls[0], text: 'Texte article', metadata: { title: 'Real Madrid' } }])

describe('article account failover', () => {
  test('retains exactly two existing accounts with articles first', () => {
    expect(articleAccounts(read)).toEqual([
      { name: 'articles', key: 'article-fixture', gateway: false },
      { name: 'principal', key: 'main-fixture', gateway: true },
    ])
  })
  test('healthy article account never calls the main account', async () => {
    let calls = 0
    const result = await crawlArticleTexts(urls, read, async (url, init) => {
      calls++
      expect(String(url)).toStartWith('https://api.apify.com/v2/')
      expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer article-fixture')
      expect(new Headers(init?.headers).has('X-Connection-Api-Key')).toBe(false)
      return success()
    })
    expect(calls).toBe(1)
    expect(result.account).toBe('articles')
    expect(result.fallbackUsed).toBe(false)
  })
  test('exhausted article credits retry identical collection through the main gateway', async () => {
    const bodies: unknown[] = []
    const result = await crawlArticleTexts(urls, read, async (url, init) => {
      bodies.push(init?.body)
      if (bodies.length === 1) return new Response('credits exhausted', { status: 402 })
      expect(String(url)).toStartWith('https://connector-gateway.lovable.dev/apify/')
      const headers = new Headers(init?.headers)
      expect(headers.get('Authorization')).toBe('Bearer gateway-fixture')
      expect(headers.get('X-Connection-Api-Key')).toBe('main-fixture')
      return success()
    })
    expect(bodies).toHaveLength(2)
    expect(bodies[0]).toBe(bodies[1])
    expect(result.account).toBe('principal')
    expect(result.fallbackUsed).toBe(true)
    expect(result.texts.get(urls[0])?.text).toBe('Texte article')
  })
  test.each([401, 403])('invalid token or explicit quota (%i) permits fallback', async (status) => {
    let calls = 0
    const result = await crawlArticleTexts(urls, read, async () => {
      calls++
      return calls === 1 ? new Response(status === 401 ? 'user-or-token-not-found' : 'monthly usage limit exceeded', { status }) : success()
    })
    expect(calls).toBe(2)
    expect(result.account).toBe('principal')
  })
  test.each([400, 403, 408, 429, 500])('unrelated errors (%i) do not duplicate a paid run', async (status) => {
    let calls = 0
    await expect(crawlArticleTexts(urls, read, async () => {
      calls++
      return new Response('actor failed', { status })
    })).rejects.toThrow(`Apify HTTP ${status}`)
    expect(calls).toBe(1)
  })
  test('both exhausted accounts stop after two attempts with the final error', async () => {
    let calls = 0
    await expect(crawlArticleTexts(urls, read, async () => {
      calls++
      return new Response('credits exhausted', { status: 402 })
    })).rejects.toThrow('Apify HTTP 402')
    expect(calls).toBe(2)
  })
})