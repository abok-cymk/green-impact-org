import type { VercelRequest, VercelResponse } from "@vercel/node"
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"
import { z } from "zod"
import { CHAT_API_KEY, CHAT_API_URL, CHAT_MODEL } from "./_server/infrastructure/chat"
import { SYSTEM_PROMPT } from "./_server/infrastructure/knowledge"

const MAX_MESSAGES = 8 // how much of the conversation is sent each time
const USER_CHARS = 500
const ASSISTANT_CHARS = 1000

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(4000) }))
    .min(1)
    .max(40),
})

// --- Limits -----------------------------------------------------------------
// With Upstash configured (UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN) the limits are shared by every
// server instance. Without it, a simple in-memory fallback is used (weaker: it resets when the function restarts).
const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN ? Redis.fromEnv() : null
const perVisitor = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(20, "10 m"), prefix: "chat:visitor" })
  : null
const perDay = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.fixedWindow(500, "1 d"), prefix: "chat:day" })
  : null

const memory = new Map<string, { count: number; reset: number }>()
function memoryLimited(ip: string) {
  const now = Date.now()
  const entry = memory.get(ip)
  if (!entry || entry.reset < now) {
    memory.set(ip, { count: 1, reset: now + 10 * 60 * 1000 })
    return false
  }
  entry.count += 1
  return entry.count > 20
}

// The visitor is checked first, so a blocked visitor cannot use up the daily allowance.
async function blocked(ip: string): Promise<"visitor" | "day" | null> {
  try {
    if (perVisitor && perDay) {
      if (!(await perVisitor.limit(ip)).success) return "visitor"
      return (await perDay.limit("all")).success ? null : "day"
    }
  } catch (error) {
    console.error("rate limit error (using fallback):", error)
  }
  return memoryLimited(ip) ? "visitor" : null
}

// --- Model call -------------------------------------------------------------
async function callModel(body: string): Promise<string> {
  let lastError: unknown
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(CHAT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${CHAT_API_KEY}` },
        body,
        signal: AbortSignal.timeout(12_000),
      })
      if (response.ok) {
        const data = (await response.json()) as { choices?: { message?: { content?: string } }[] }
        // Qwen3 can wrap its reasoning in <think> tags. Visitors should never see that.
        const reply = (data.choices?.[0]?.message?.content ?? "")
          .replace(/<think>[\s\S]*?<\/think>/g, "")
          .replace(/<think>[\s\S]*$/, "")
          .trim()
        if (!reply) throw new Error("Empty reply")
        return reply
      }
      const detail = (await response.text()).slice(0, 300)
      lastError = new Error(`Provider responded ${response.status}: ${detail}`)
      // Retry only when trying again could help (busy or temporarily down)
      if (response.status < 500 && response.status !== 429) break
    } catch (error) {
      lastError = error // timeout or network trouble: try once more
    }
    await new Promise((r) => setTimeout(r, 700))
  }
  throw lastError
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" })
  if (!CHAT_API_URL || !CHAT_API_KEY || !CHAT_MODEL) {
    return res.status(500).json({ error: "Chat is not configured" })
  }

  const parsed = Body.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: "Invalid request" })

  const messages = parsed.data.messages.slice(-MAX_MESSAGES).map((m) => ({
    role: m.role,
    content: m.content.slice(0, m.role === "user" ? USER_CHARS : ASSISTANT_CHARS),
  }))
  if (messages[messages.length - 1].role !== "user") return res.status(400).json({ error: "Invalid request" })

  const forwarded = req.headers["x-forwarded-for"]
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0].trim() ?? "unknown"
  const limit = await blocked(ip)
  if (limit === "day") {
    return res.status(429).json({ error: "The assistant has reached its daily limit. Please use the contact page." })
  }
  if (limit === "visitor") {
    return res.status(429).json({ error: "Too many messages. Please try again in a few minutes." })
  }

  // "/no_think" is Qwen3's switch to skip long reasoning, which keeps replies fast and cheap.
  // Other models (including Qwen3.5) may read it as ordinary text, so it is only added for Qwen3-xx models.
  const last = messages.length - 1
  const forModel = /qwen3-/i.test(CHAT_MODEL)
    ? messages.map((m, i) => (i === last ? { ...m, content: `${m.content} /no_think` } : m))
    : messages

  try {
    const reply = await callModel(
      JSON.stringify({
        model: CHAT_MODEL,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...forModel],
        temperature: 0.2, // low = sticks to the facts
        // Answers are kept short by the instructions. The extra room is for models that "think" first,
        // because their hidden thinking counts against this limit and could otherwise leave the reply empty.
        max_tokens: 800,
      })
    )
    return res.status(200).json({ reply })
  } catch (error) {
    // Shows in the terminal running "vercel dev" (and in Vercel's logs), never to visitors
    console.error("chat error:", error)
    return res.status(502).json({ error: "The assistant is unavailable right now." })
  }
}