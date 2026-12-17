import type { VercelRequest, VercelResponse } from '@vercel/node';
import { db } from '../_server/testimonials/_lib/db';
import { bodyOf, clean, esc } from '../_server/testimonials/_lib/security';
import { verifyAdmin } from '../_server/testimonials/_lib/token';

function page(res: VercelResponse, status: number, title: string, inner: string) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'");
  res.status(status).send(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:640px;margin:2rem auto;padding:0 1rem;color:#1b1b1b}
textarea,input{width:100%;box-sizing:border-box;font:inherit;padding:.5rem;margin:.25rem 0 1rem}
button{font:inherit;padding:.6rem 1.2rem;margin-right:.5rem;border:0;border-radius:6px;cursor:pointer}
.ok{background:#1f7a3d;color:#fff}.no{background:#b3261e;color:#fff}
.box{background:#f4f4f2;padding:.75rem 1rem;border-radius:6px;margin:.25rem 0 1rem;white-space:pre-wrap}
small{color:#666}</style></head><body>${inner}</body></html>`);
}

const first = (v: unknown) => (Array.isArray(v) ? v[0] : v);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const post = req.method === 'POST';
  if (!post && req.method !== 'GET') return page(res, 405, 'Not allowed', '<p>Method not allowed.</p>');

  const src = post ? bodyOf(req) : (req.query as Record<string, unknown>);
  const id = clean(first(src.id), 64);
  const exp = Number(first(src.exp));
  const sig = clean(first(src.sig), 128);
  if (!id || !verifyAdmin(id, exp, sig)) {
    return page(res, 401, 'Link not valid', '<h1>Link not valid</h1><p>This review link is invalid or has expired.</p>');
  }

  try {
    if (post) {
      const action = first(src.action);
      if (action !== 'approve' && action !== 'reject') return page(res, 400, 'Invalid', '<p>Invalid action.</p>');
      const textEn = clean(first(src.final_text_en), 600);
      const headEn = clean(first(src.headline_en), 100);
      if (action === 'approve' && textEn.length < 20) {
        return page(res, 400, 'English text needed', '<h1>English text needed</h1><p>Go back and type the English text (at least 20 characters) before approving.</p>');
      }
      const r = await db.execute({
        sql: `UPDATE testimonials
              SET status = ?, reviewed_at = datetime('now'),
                  final_text_en = COALESCE(NULLIF(?, ''), final_text_en),
                  headline_en = COALESCE(NULLIF(?, ''), headline_en)
              WHERE id = ?`,
        args: [action === 'approve' ? 'approved' : 'rejected', textEn, headEn, id],
      });
      if (r.rowsAffected !== 1) return page(res, 404, 'Not found', '<p>Testimonial not found.</p>');
      return page(res, 200, 'Done', `<h1>${action === 'approve' ? 'Approved' : 'Rejected'}</h1><p>Done. You can close this tab.</p>`);
    }

    const r = await db.execute({
      sql: `SELECT t.*, s.answers_json FROM testimonials t
            JOIN verification_sessions s ON s.id = t.session_id WHERE t.id = ?`,
      args: [id],
    });
    const t = r.rows[0];
    if (!t) return page(res, 404, 'Not found', '<p>Testimonial not found.</p>');

    let qa = '';
    try {
      const list = JSON.parse(String(t.answers_json)) as { question?: string; answer?: string }[];
      qa = list.map((a) => `Q: ${a.question ?? ''}\nA: ${a.answer ?? ''}`).join('\n\n');
    } catch { /* answers may already have been cleared */ }

    return page(res, 200, 'Review testimonial', `
<h1>Review testimonial</h1>
<p><strong>${esc(t.public_label)}</strong> · ${esc(t.verification)} · status: ${esc(t.status)}
${t.badge_label ? `<br><small>Badge: ${esc(t.badge_label)}</small>` : ''}</p>
<h2>As written (${esc(t.lang ?? 'language unknown')})</h2>
${t.headline ? `<div class="box"><strong>${esc(t.headline)}</strong></div>` : ''}
<div class="box">${esc(t.final_text)}</div>
${t.ai_draft ? `<h2>AI draft</h2><div class="box">${esc(t.ai_draft)}</div>` : ''}
<h2>Their answers</h2><div class="box">${esc(qa) || '(none)'}</div>
<form method="post" action="/api/admin/review">
  <input type="hidden" name="id" value="${esc(id)}">
  <input type="hidden" name="exp" value="${esc(exp)}">
  <input type="hidden" name="sig" value="${esc(sig)}">
  <h2>English copy (shown publicly)</h2>
  <label>Headline<input name="headline_en" maxlength="100" value="${esc(t.headline_en ?? '')}"></label>
  <label>Quote<textarea name="final_text_en" rows="5" maxlength="600">${esc(t.final_text_en ?? '')}</textarea></label>
  <button class="ok" name="action" value="approve">Approve</button>
  <button class="no" name="action" value="reject">Reject</button>
</form>`);
  } catch (err) {
    console.error('admin review failed', err);
    return page(res, 500, 'Error', '<p>Something went wrong. Try again.</p>');
  }
}