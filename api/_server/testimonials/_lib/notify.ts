import { signAdmin } from './token';
import { esc } from './security';

/** Sends the moderation email. Only the public label is included, never a name. Failures are swallowed on purpose. */
export async function sendReviewEmail(t: {
  id: string; publicLabel: string; verification: string; quote: string; quoteEn: string | null;
}): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return;

  const base = process.env.PUBLIC_BASE_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '');
  const exp = Math.floor(Date.now() / 1000) + 7 * 24 * 3600;
  const link = `${base}/api/admin/review?id=${encodeURIComponent(t.id)}&exp=${exp}&sig=${signAdmin(t.id, exp)}`;

  const html = `
    <p><strong>New testimonial to review</strong> (${esc(t.verification)})</p>
    <p>From: ${esc(t.publicLabel)}</p>
    <blockquote>${esc(t.quote)}</blockquote>
    ${t.quoteEn && t.quoteEn !== t.quote ? `<p>English:</p><blockquote>${esc(t.quoteEn)}</blockquote>` : ''}
    <p><a href="${esc(link)}">Open review page</a> (valid for 7 days)</p>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      signal: AbortSignal.timeout(5_000),
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM ?? 'GII Testimonials <onboarding@resend.dev>',
        to: [to],
        subject: `New testimonial to review (${t.verification})`,
        html,
      }),
    });
    if (!r.ok) console.error('Review email failed', r.status, t.id);
  } catch (e) {
    // The row is already saved, so the submission still succeeds.
    console.error('Review email failed', t.id, e instanceof Error ? e.message : e);
  }
}