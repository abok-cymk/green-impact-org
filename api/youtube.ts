// Vercel serverless function: GET /api/youtube?playlist=PL... or ?channel=UC...
// Reads YouTube's public RSS feed (no API key) and returns the latest videos as JSON.

type Req = { query: Record<string, string | string[] | undefined> }
type Res = {
  status(code: number): Res
  setHeader(name: string, value: string): void
  json(body: unknown): void
}

const ID = /^[A-Za-z0-9_-]{10,64}$/
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

const decode = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")

export default async function handler(req: Req, res: Res) {
  const playlist = one(req.query.playlist)
  const channel = one(req.query.channel)

  // Only ever build the URL from a validated ID, so this can't be pointed elsewhere
  const param =
    playlist && ID.test(playlist)
      ? `playlist_id=${playlist}`
      : channel && ID.test(channel)
        ? `channel_id=${channel}`
        : null

  if (!param) return res.status(400).json({ videos: [], error: "Invalid source" })

  try {
    const response = await fetch(`https://www.youtube.com/feeds/videos.xml?${param}`)
    if (!response.ok) throw new Error(`YouTube responded ${response.status}`)
    const xml = await response.text()

    const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
      .slice(0, 30)
      .map(([, entry]) => ({
        id: entry.match(/<yt:videoId>([^<]+)</)?.[1],
        title: decode(entry.match(/<title>([^<]*)</)?.[1] ?? ""),
        published: entry.match(/<published>([^<]+)</)?.[1],
      }))
      .filter((v) => v.id)

    // Cached for an hour on Vercel's edge, so visitors never wait on YouTube
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400")
    return res.status(200).json({ videos })
  } catch {
    return res.status(502).json({ videos: [], error: "Could not load videos" })
  }
}