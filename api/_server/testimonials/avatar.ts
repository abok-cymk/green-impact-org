import { createHash } from "node:crypto"
import type { VercelRequest, VercelResponse } from "@vercel/node"

export function avatar(req: VercelRequest, res: VercelResponse) {
  const { id, v } = req.query
  if (req.method !== "GET") return res.status(405).end()
  if (v !== "1" || typeof id !== "string" || !id || id.length > 128) {
    return res.status(400).end()
  }
  const hash = createHash("sha256").update(`1:${id}`).digest()
  const hue = hash[0] % 360
  const tiles = Array.from({ length: 15 }, (_, index) => {
    if (!(hash[index + 1] & 1)) return ""
    const x = index % 3
    const y = Math.floor(index / 3)
    return `<rect x="${x * 16 + 8}" y="${y * 16 + 8}" width="16" height="16"/>` +
      (x < 2 ? `<rect x="${(4 - x) * 16 + 8}" y="${y * 16 + 8}" width="16" height="16"/>` : "")
  }).join("")
  res.setHeader("Content-Type", "image/svg+xml")
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable")
  return res.status(200).send(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="hsl(${hue},45%,90%)"/><g fill="hsl(${hue},48%,38%)">${tiles}</g></svg>`)
}
