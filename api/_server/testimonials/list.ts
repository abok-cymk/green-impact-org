import type { VercelRequest, VercelResponse } from '@vercel/node';
import { cors } from './_lib/security';
import { db } from './_lib/db';


export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (cors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'method_not_allowed' });

  try {
    const [items, count] = await Promise.all([
      db.execute(`SELECT id, headline_en, final_text_en, public_label, badge_label, verification, reviewed_at, is_founder, featured
                  FROM testimonials
                  WHERE status = 'approved' AND final_text_en IS NOT NULL
                  ORDER BY is_founder DESC, featured DESC, reviewed_at DESC LIMIT 60`),
      db.execute(`SELECT COUNT(*) AS n FROM testimonials WHERE status = 'approved' AND verification = 'ai_verified'`),
    ]);
    // Vercel's edge reuses the answer for 60s; browsers check back every time. Errors are not cached.
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
    res.setHeader('Vary', 'Origin'); // CORS headers differ by origin
    return res.status(200).json({
      count: Number(count.rows[0]?.n ?? 0),
      items: items.rows.map((r) => ({
        id: r.id,
        headline: r.headline_en,
        quote: r.final_text_en,
        publicLabel: r.public_label,
        badgeLabel: r.badge_label,
        verification: r.verification,
        approvedAt: r.reviewed_at, 
        isFounder: Number(r.is_founder),
        featured: Number(r.featured),
      })),
    });
  } catch (err) {
    console.error('testimonials failed', err);
    return res.status(500).json({ error: 'server_error' });
  }
}
