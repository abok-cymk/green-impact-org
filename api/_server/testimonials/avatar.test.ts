import { describe, expect, it, vi } from "vitest"
import type { VercelRequest, VercelResponse } from "@vercel/node"
import { avatar } from "./avatar"

function render(id: string) {
  const headers: Record<string, string> = {}
  let body = ""
  const response = {
    setHeader: (name: string, value: string) => { headers[name] = value },
    status: vi.fn().mockReturnThis(),
    send: (value: string) => { body = value },
  }
  avatar(
    { method: "GET", query: { id, v: "1" } } as unknown as VercelRequest,
    response as unknown as VercelResponse
  )
  return { headers, body }
}

describe("avatar rendering", () => {
  it("renders a stable SVG for the same testimonial", () => {
    const first = render("testimonial-a")
    expect(first).toEqual(render("testimonial-a"))
    expect(first.body).toContain("<svg")
    expect(first.headers["Content-Type"]).toBe("image/svg+xml")
    expect(first.headers["Cache-Control"]).toBe("public, max-age=31536000, immutable")
  })

  it("varies the graphic by testimonial", () => {
    expect(render("testimonial-a").body).not.toBe(render("testimonial-b").body)
  })
})
