import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import domains from 'disposable-email-domains'

const disposable = new Set<string>(domains)

function emailLimiter() {
  const url = process.env.LAYERBASE_REDIS_REST_URL
  const token = process.env.LAYERBASE_REDIS_REST_TOKEN
  if (!url || !token) return null
  return new Ratelimit({ redis: new Redis({ url, token }), limiter: Ratelimit.slidingWindow(3, '10 m'), prefix: 'blog:otp' })
}

// Runs before a code is sent. On Vercel, a missing limiter blocks sending.
export const guardCodeRequest = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== '/email-otp/send-verification-otp') return
  const email = String(ctx.body?.email ?? '').trim().toLowerCase()
  if (disposable.has(email.split('@')[1] ?? '')) {
    throw new APIError('BAD_REQUEST', { message: 'Use a permanent email address.' })
  }
  const limiter = emailLimiter()
  if (!limiter) {
    if (process.env.VERCEL) throw new APIError('SERVICE_UNAVAILABLE', { message: 'Sign-in is unavailable.' })
    return
  }
  if (!(await limiter.limit(email)).success) {
    throw new APIError('TOO_MANY_REQUESTS', { message: 'Too many codes. Try again in 10 minutes.' })
  }
})
