import Redis from "ioredis"
import { RateLimiterRedis } from "rate-limiter-flexible"
import { APIError, createAuthMiddleware } from "better-auth/api"
import domains from "disposable-email-domains"

const disposable = new Set<string>(domains)

let cachedLimiter: RateLimiterRedis | null | undefined

function emailLimiter() {
  if (cachedLimiter !== undefined) return cachedLimiter

  const url = process.env.REDIS_URL
  if (!url) {
    cachedLimiter = null
    return null
  }

  const redisClient = new Redis(url, {
    maxRetriesPerRequest: 3,
    connectTimeout: 5000,
    enableReadyCheck: false,
    ...(url.startsWith("rediss://")
      ? { tls: { servername: new URL(url).hostname } }
      : {}),
  })

  redisClient.on("error", (err) => {
    console.error("[Redis connection error]", err.message)
  })

  cachedLimiter = new RateLimiterRedis({
    storeClient: redisClient,
    keyPrefix: "blog:otp",
    points: 3, // 3 attempts
    duration: 600, // per 10 minutes (600 seconds)
  })

  return cachedLimiter
}

// Runs before a code is sent. On Vercel, a missing limiter blocks sending.
export const guardCodeRequest = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== "/email-otp/send-verification-otp") return

  const email = String(ctx.body?.email ?? "")
    .trim()
    .toLowerCase()
  if (disposable.has(email.split("@")[1] ?? "")) {
    throw new APIError("BAD_REQUEST", {
      message: "Use a permanent email address.",
    })
  }

  const limiter = emailLimiter()
  if (!limiter) {
    if (process.env.VERCEL) {
      throw new APIError("SERVICE_UNAVAILABLE", {
        message: "Sign-in is unavailable.",
      })
    }
    return
  }

  try {
    await limiter.consume(email)
  } catch (err) {
    // RateLimiterRes object is thrown when points are exceeded
    if (err && typeof err === "object" && "msBeforeNext" in err) {
      throw new APIError("TOO_MANY_REQUESTS", {
        message: "Too many codes. Try again in 10 minutes.",
      })
    }
    throw err
  }
})
