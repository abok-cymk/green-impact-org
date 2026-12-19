import type { VercelRequest, VercelResponse } from "@vercel/node"
import list from "./_server/testimonials/list"
import verify from "./_server/testimonials/verify"
import submit from "./_server/testimonials/submit"
import review from "./_server/testimonials/review"
import { avatar } from "./_server/testimonials/avatar"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const action = req.query.action ?? "list"
  switch (action) {
    case "list": return list(req, res)
    case "verify": return verify(req, res)
    case "submit": return submit(req, res)
    case "review": return review(req, res)
    case "avatar": return avatar(req, res)
    default: return res.status(400).json({ error: "unknown_action" })
  }
}
