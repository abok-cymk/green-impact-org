import React from "react"
import type { VercelRequest, VercelResponse } from "@vercel/node"
import { Resend } from "resend"
import { render } from "@react-email/render"
import { z } from "zod"
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"
import { WelcomeEmail } from "./_server/emails/WelcomeEmail"

import {
  generateFormToken,
  decryptFormToken,
  sanitizeInput,
  signConfirmation,
  verifyConfirmation,
} from "./_server/lib/helpers"
import { TOKEN_EXPIRY_MS } from "./_server/lib/constants"

import {
  RESEND_API_KEY,
  RESEND_SEGMENT_AUDIENCE_ID,
  RESEND_TOPICS_ID,
} from "./_server/infrastructure/resend"
import {
  UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN,
} from "./_server/infrastructure/upstash"

const apiKey = RESEND_API_KEY
const segmentAudienceId = RESEND_SEGMENT_AUDIENCE_ID
const topicsID = RESEND_TOPICS_ID
const upstashRedisUrl = UPSTASH_REDIS_REST_URL
const upstashRedisToken = UPSTASH_REDIS_REST_TOKEN

const resend = new Resend(apiKey)

const rateLimitStore =
  upstashRedisUrl && upstashRedisToken
    ? new Redis({ url: upstashRedisUrl, token: upstashRedisToken })
    : null

const rateLimiter = rateLimitStore
  ? new Ratelimit({
      redis: rateLimitStore,
      limiter: Ratelimit.slidingWindow(5, "1 m"),
      prefix: "green-impact:newsletter",
    })
  : null

// Caps how often one address can be sent a confirmation, whatever IP asks.
const emailLimiter = rateLimitStore
  ? new Ratelimit({
      redis: rateLimitStore,
      limiter: Ratelimit.slidingWindow(3, "1 h"),
      prefix: "green-impact:newsletter-email",
    })
  : null

const FROM = "Green Impact Innovators <info@greenimpactinnovators.works>"
// Never built from request headers, so nobody can point the link at another site.
const BASE_URL = process.env.PUBLIC_BASE_URL ?? "https://greenimpactinnovators.works"

const SubscribeSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email("Invalid email address"))
    .transform((value) => value.toLowerCase()),
  website: z.string().optional(),
  formToken: z.string().min(1, "Security token missing"),
})

function buildContactPayload(email: string) {
  return {
    email,
    unsubscribed: false,
    ...(segmentAudienceId ? { audienceId: segmentAudienceId } : {}),
  }
}

function getClientIp(req: VercelRequest) {
  const forwardedFor = req.headers["x-forwarded-for"]
  if (forwardedFor) {
    return Array.isArray(forwardedFor)
      ? forwardedFor[0]
      : forwardedFor.split(",")[0]?.trim() || "unknown"
  }
  return (req.headers["x-real-ip"] as string)?.trim() || "unknown"
}

async function sendConfirmation(email: string) {
  const expires = Date.now() + TOKEN_EXPIRY_MS
  const query = new URLSearchParams({
    email,
    expires: String(expires),
    sig: signConfirmation(email, expires),
  })
  const link = sanitizeInput(`${BASE_URL}/api/subscribe?${query}`)
  const { error } = await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Confirm your subscription",
    html: `<p>Please confirm that you want updates from Green Impact Innovators.</p>
<p><a href="${link}">Confirm my subscription</a></p>
<p>The link works for 24 hours. If you did not ask for this, ignore this email.</p>`,
  })
  if (error) throw new Error(`Confirmation email failed: ${error.name}`)
}

// Runs only after the owner of the address has confirmed.
async function subscribe(email: string) {
  if (segmentAudienceId) {
    const existing = await resend.contacts.get({ email, audienceId: segmentAudienceId })
    if (existing.error && existing.error.name !== "not_found") {
      throw new Error(`Contact lookup failed: ${existing.error.name}`)
    }
    // Already on the list: opening the link twice must not send a second welcome.
    if (existing.data && !existing.data.unsubscribed) return

    const saved = existing.data
      ? await resend.contacts.update(buildContactPayload(email))
      : await resend.contacts.create(buildContactPayload(email))
    if (saved.error) throw new Error(`Contact save failed: ${saved.error.name}`)
  }

  if (topicsID) {
    const { error } = await resend.contacts.topics.update({
      email,
      topics: [{ id: topicsID, subscription: "opt_in" }],
    })
    if (error) throw new Error(`Topic update failed: ${error.name}`)
  }

  const html = await render(
    React.createElement(WelcomeEmail, {
      unsubscribeUrl: "{{{RESEND_UNSUBSCRIBE_URL}}}",
    })
  )
  const { error } = await resend.emails.send({
    from: FROM,
    to: email,
    bcc: "greenimpactinnovators@gmail.com",
    subject: "Welcome to Green Impact Innovators! 🎉",
    html,
    headers: { "List-Unsubscribe": "<{{{RESEND_UNSUBSCRIBE_URL}}}>" },
  })
  // The person is subscribed at this point, so a failed welcome is only logged.
  if (error) console.error("Welcome email failed:", error.name)
}

function page(res: VercelResponse, status: number, body: string) {
  res.setHeader("Content-Type", "text/html; charset=utf-8")
  res.setHeader("Cache-Control", "no-store")
  res.setHeader("Referrer-Policy", "no-referrer")
  res.setHeader("Content-Security-Policy", "default-src 'none'; form-action 'self'")
  return res.status(status).send(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Newsletter</title><body>${body}</body></html>`
  )
}

// GET shows a button and POST subscribes, so email scanners that open links confirm nothing.
async function confirm(req: VercelRequest, res: VercelResponse) {
  const email = String(req.query.email ?? "")
  const expires = Number(req.query.expires)
  const sig = String(req.query.sig)

  try {
    if (!verifyConfirmation(email, expires, sig)) {
      return page(res, 400, "<h1>Link not valid</h1><p>Please subscribe again on our website.</p>")
    }
    if (req.method === "GET") {
      const query = new URLSearchParams({ email, expires: String(expires), sig })
      return page(
        res,
        200,
        `<h1>One more step</h1><form method="post" action="${sanitizeInput(`/api/subscribe?${query}`)}"><button>Subscribe ${sanitizeInput(email)}</button></form>`
      )
    }
    await subscribe(email)
    return page(res, 200, "<h1>You are subscribed</h1><p>Thank you for joining us.</p>")
  } catch (error) {
    console.error("Newsletter confirmation failed:", error)
    return page(res, 500, "<h1>Something went wrong</h1><p>Please open the link again.</p>")
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" })
  }
  if (!apiKey) {
    console.error("Newsletter Error: RESEND_API_KEY is missing")
    return res.status(500).json({ error: "Newsletter service configuration missing" })
  }
  if (req.query.sig) return confirm(req, res)
  if (req.method === "GET") return res.status(200).json({ token: generateFormToken() })

  const parsedBody = SubscribeSchema.safeParse(req.body)

  if (!parsedBody.success) {
    const tree = z.treeifyError(parsedBody.error)
    return res.status(400).json({ error: "Invalid email address or security token", details: tree })
  }

  const { email, website, formToken } = parsedBody.data

  if (website && website.trim() !== "") {
    console.warn(`Newsletter Honeypot triggered by: ${email}`)
    return res.status(200).json({ success: true, id: "honeypot-triggered" })
  }

  // Token integrity check
  const initialTime = decryptFormToken(formToken)
  if (initialTime == null) {
    console.warn("Newsletter: Invalid or tampered security token received.")
    return res.status(400).json({ error: "Security validation failed." })
  }

  const currentTime = Date.now()
  const msElapsed = currentTime - initialTime

  if (msElapsed > TOKEN_EXPIRY_MS) {
    console.warn(`Newsletter: Expired token used by ${email}`)
    return res.status(400).json({
      error: "Form session expired. Please refresh the page and try again.",
    })
  }

  try {
    if (rateLimiter && !(await rateLimiter.limit(getClientIp(req))).success) {
      return res.status(429).json({
        error: "Too many subscription attempts. Please try again later.",
      })
    }
    // Same answer either way, so the form reveals nothing about an address.
    if (!emailLimiter || (await emailLimiter.limit(email)).success) {
      await sendConfirmation(email)
    }
    return res.status(200).json({ success: true })
  } catch (error) {
    console.error("Newsletter signup failed:", error)
    return res.status(500).json({ error: "Subscription failed" })
  }
}
