export function hasCronAuthorization(headers: Headers, secret: string | undefined) {
  return Boolean(secret && headers.get('x-cron-secret') === secret)
}