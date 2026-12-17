import type { VercelRequest, VercelResponse } from '@vercel/node';
import { db } from '../_server/testimonials/_lib/db';

/** Daily. Vercel sends `Authorization: Bearer $CRON_SECRET` to cron routes. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ error: 'unauthorized' });

  try {
    // Raw answers can contain names, so blank them once a decision has been made and a month has passed.
    const blanked = await db.execute(`
      UPDATE verification_sessions SET answers_json = '[]'
      WHERE answers_json <> '[]' AND consumed_at < datetime('now', '-30 days')
        AND id IN (SELECT session_id FROM testimonials WHERE status <> 'pending')`);
    // Sessions that were never submitted.
    const abandoned = await db.execute(`
      DELETE FROM verification_sessions
      WHERE consumed_at IS NULL AND created_at < datetime('now', '-7 days')`);
    // Rejected rows are kept for 90 days, then deleted (the session row goes with it).
    const rejected = await db.execute(`
      DELETE FROM testimonials WHERE status = 'rejected' AND reviewed_at < datetime('now', '-90 days')`);
    return res.status(200).json({
      blanked: blanked.rowsAffected, abandoned: abandoned.rowsAffected, rejected: rejected.rowsAffected,
    });
  } catch (err) {
    console.error('cleanup failed', err);
    return res.status(500).json({ error: 'server_error' });
  }
}