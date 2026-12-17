import type { VercelRequest, VercelResponse } from '@vercel/node';
import { randomUUID } from 'node:crypto';
import { db } from './_server/testimonials/_lib/db';
import { ROLE_PHRASE, ROLES, type Role } from './_server/testimonials/_lib/config';
import { toEnglish } from './_server/testimonials/_lib/gemini';
import { sendReviewEmail } from './_server/testimonials/_lib/notify';
import { bodyOf, clean, cors } from './_server/testimonials/_lib/security';
import { verifySubmitToken } from './_server/testimonials/_lib/token';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });

  const b = bodyOf(req);
  const finalText = clean(b.finalText, 500);
  const headline = clean(b.headline, 80) || null;
  const anonymous = b.anonymous === true;
  const displayName = anonymous ? null : clean(b.displayName, 60) || null;
  const location = clean(b.location, 60) || null;

  if (finalText.length < 20 || (!anonymous && !displayName) || b.consentPublish !== true || b.consentDataStorage !== true) {
    return res.status(400).json({ error: 'invalid_input' });
  }

  try {
    const token = verifySubmitToken(b.submitToken);
    if (!token) return res.status(401).json({ error: 'invalid_token' });

    const r = await db.execute({
      sql: `SELECT id, role, relevance, lang, badge_label, ai_draft, consumed_at
            FROM verification_sessions WHERE id = ? AND expires_at > datetime('now')`,
      args: [token.sid],
    });
    const s = r.rows[0];
    if (!s || !ROLES.includes(s.role as Role)) return res.status(401).json({ error: 'invalid_token' });
    if (s.consumed_at) return res.status(409).json({ error: 'already_submitted' });

    const role = s.role as Role;
    const verification = Number(s.relevance ?? 0) >= 2 ? 'ai_verified' : 'unverified';
    // An unverified submission never wears a badge.
    const badge = verification === 'ai_verified' ? (s.badge_label as string | null) : null;

    // English display copy. Translate before claiming the token so a slow call never strands the user.
    let lang = (s.lang as string | null) ?? null;
    let quoteEn: string | null = null;
    let headlineEn: string | null = null;
    if (lang === 'en') {
      quoteEn = finalText;
      headlineEn = headline;
    } else {
      const en = await toEnglish(finalText, headline);
      if (en) {
        lang = en.lang;
        quoteEn = en.quoteEn;
        headlineEn = en.headlineEn;
      }
    }

    const publicLabel = anonymous
      ? `${ROLE_PHRASE[role]}${location ? ` from ${location}` : ''}`
      : `${displayName}${location ? `, ${location}` : ''}`;

    // Claim the single-use token. If another request got there first, rowsAffected is 0.
    const claim = await db.execute({
      sql: `UPDATE verification_sessions SET consumed_at = datetime('now') WHERE id = ? AND consumed_at IS NULL`,
      args: [token.sid],
    });
    if (claim.rowsAffected !== 1) return res.status(409).json({ error: 'already_submitted' });

    const id = randomUUID();
    try {
      await db.execute({
        sql: `INSERT INTO testimonials
                (id, session_id, role, badge_label, verification, ai_draft, final_text, headline,
                 final_text_en, headline_en, display_name, location, is_anonymous, public_label, lang,
                 consent_publish, consent_storage)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)`,
        args: [id, token.sid, role, badge, verification, s.ai_draft as string | null, finalText, headline,
          quoteEn, headlineEn, displayName, location, anonymous ? 1 : 0, publicLabel, lang],
      });
    } catch (e) {
      await db.execute({ sql: 'UPDATE verification_sessions SET consumed_at = NULL WHERE id = ?', args: [token.sid] });
      throw e;
    }

    await sendReviewEmail({ id, publicLabel, verification, quote: finalText, quoteEn });
    return res.status(201).json({
      status: 'pending',
      message: 'Thank you. Your story will appear once our team reviews it.',
    });
  } catch (err) {
    console.error('submit-testimonial failed', err);
    return res.status(500).json({ error: 'server_error' });
  }
}