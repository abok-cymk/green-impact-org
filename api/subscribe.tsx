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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "GET") {
    const token = generateFormToken()
    return res.status(200).json({ token })
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" })
  }

  if (!apiKey) {
    console.error("Newsletter Error: RESEND_API_KEY is missing")
    return res
      .status(500)
      .json({ error: "Newsletter service configuration missing" })
  }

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

  const clientIp = getClientIp(req)
  let operation = "request setup"

  try {
    if (rateLimiter) {
      operation = "Upstash rate-limit check"
      const rateLimitResult = await rateLimiter.limit(clientIp)
      if (!rateLimitResult.success) {
        return res.status(429).json({
          error: "Too many subscription attempts. Please try again later.",
        })
      }
    }

    let alreadySubscribed = false
    // 1. Manage Contact in Resend
    if (segmentAudienceId) {
      let existingContact = null

      try {
        operation = "Resend contact lookup"
        const contactRes = await resend.contacts.get({
          email,
          audienceId: segmentAudienceId,
        })
        existingContact = contactRes.data
      } catch (err: any) {
        if (err?.statusCode !== 404 && err?.status !== 404) {
          throw err
        }
      }

      if (existingContact && existingContact.unsubscribed === false) {
        alreadySubscribed = true
      } else if (existingContact) {
        operation = "Resend contact update"
        await resend.contacts.update(buildContactPayload(email))
      } else {
        operation = "Resend contact create"
        await resend.contacts.create(buildContactPayload(email))
      }
    }

    // 2. Manage Topics
    if (topicsID) {
      operation = "Resend topic update"
      const { error: topicError } = await resend.contacts.topics.update({
          email,
          topics: [{ id: topicsID, subscription: "opt_in" }],
        })
      if (topicError) throw new Error("Could not update newsletter topic")
    }

    if (alreadySubscribed) return res.status(200).json({ success: true, alreadySubscribed: true })

    // 3. Send Welcome Email
    operation = "Welcome email rendering"
    const emailHtml = await render(
      React.createElement(WelcomeEmail, {
        unsubscribeUrl: "{{{RESEND_UNSUBSCRIBE_URL}}}",
      })
    )

    operation = "Resend welcome email send"
    const { error: sendError } = await resend.emails.send({
      from: "Green Impact Innovators <info@greenimpactinnovators.works>",
      to: email,
      bcc: "greenimpactinnovators@gmail.com",
      subject: "Welcome to Green Impact Innovators! 🎉",
      html: emailHtml,
      headers: {
        "List-Unsubscribe": "<{{{RESEND_UNSUBSCRIBE_URL}}}>",
      },
    })

    if (sendError) {
      console.error("Resend Email Send Error:", sendError)
    }

    return res.status(200).json({ success: true })
  } catch (error: any) {
    const cause = error?.cause
    console.error("Newsletter Subscription Exception:", {
      operation,
      name: error?.name,
      message: error?.message || String(error),
      causeCode: cause?.code,
      causeMessage: cause?.message,
    })
    return res.status(500).json({
      error: "Subscription failed",
      message: error.message,
      ...(process.env.NODE_ENV !== "production"
        ? {
            debug: {
              operation,
              causeCode: cause?.code,
            },
          }
        : {}),
    })
  }
}
