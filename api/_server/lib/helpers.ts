import crypto from "crypto"
import { ENCRYPTION_SECRET } from "../infrastructure/honeypot.js"
import dns from "dns/promises"

// Helper to escape dangerous characters and prevent HTML/XSS injection in emails
export function sanitizeInput(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;")
}

// The token is a timestamp plus an HMAC, so it can be read but not altered.
function signTimestamp(timestamp: string): string {
  if (!ENCRYPTION_SECRET) throw new Error("ENCRYPTION_SECRET is not set")
  return crypto
    .createHmac("sha256", ENCRYPTION_SECRET)
    .update(`form:${timestamp}`)
    .digest("base64url")
}

export function generateFormToken(): string {
  const timestamp = Date.now().toString()
  return `${timestamp}.${signTimestamp(timestamp)}`
}

export function decryptFormToken(token: string): number | null {
  const [timestamp, signature, extra] = token.split(".")
  if (!timestamp || !signature || extra !== undefined) return null

  const given = Buffer.from(signature)
  const expected = Buffer.from(signTimestamp(timestamp))
  if (given.length !== expected.length) return null
  return crypto.timingSafeEqual(given, expected) ? Number(timestamp) : null
}

// Confirmation links: the email and expiry are readable, but cannot be changed.
export function signConfirmation(email: string, expires: number): string {
  if (!ENCRYPTION_SECRET) throw new Error("ENCRYPTION_SECRET is not set")
  return crypto
    .createHmac("sha256", ENCRYPTION_SECRET)
    .update(`confirm:${expires}:${email}`)
    .digest("base64url")
}

export function verifyConfirmation(email: string, expires: number, signature: string): boolean {
  if (!(expires > Date.now())) return false
  const given = Buffer.from(signature)
  const expected = Buffer.from(signConfirmation(email, expires))
  return given.length === expected.length && crypto.timingSafeEqual(given, expected)
}

// 1. Helper function to check if the email provider actually exists
export async function hasValidMailServer(email: string): Promise<boolean> {
  try {
    const domain = email.split("@")[1]
    if (!domain) return false

    // Resolve the active Mail Exchange (MX) records for the domain
    const mxRecords = await dns.resolveMx(domain)
    return mxRecords && mxRecords.length > 0
  } catch (error) {
    // In non-production environments (development/testing), bypass strict MX failures
    // to allow testing with mock domains like example.com or local addresses.
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[DEV] Bypassing missing MX records for domain: ${email}`)
      return true
    }
    // If the domain has no email server, it will throw an error
    return false
  }
}