import type { VercelRequest, VercelResponse } from '@vercel/node';
import { randomUUID } from 'node:crypto';
import { db } from './_lib/db';
import {
  DEFAULT_FOLLOWUP, LIMITS, QUESTION_IDS, ROLES,
  type QuestionId, type Role,
} from './_lib/config';
import { reviewAnswers } from './_lib/gemini';
import { bodyOf, clean, clientIp, cors, ipHash, verifyTurnstile } from './_lib/security';
import { signSubmitToken } from './_lib/token';

const TURNSTILE_ACTION = 'testimonial'; // must match data-action on the widget

type Answer = { questionId: QuestionId; question: string; answer: string };

function parseAnswers(v: unknown): Answer[] | null {
  if (!Array.isArray(v) || v.length < 2 || v.length > 4) return null;
  const out: Answer[] = [];
  for (const a of v) {
    const o = (a ?? {}) as Record<string, unknown>;
    const answer = clean(o.answer, LIMITS.answerMax);
    const question = clean(o.question, LIMITS.questionMax);
    if (!QUESTION_IDS.includes(o.questionId as QuestionId) || !answer || !question) return null;
    out.push({ questionId: o.questionId as QuestionId, question, answer });
  }
  return out;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });

  const body = bodyOf(req);
  const answers = parseAnswers(body.answers);
  const roleIn = body.role as Role;
  if (!answers || !ROLES.includes(roleIn)) return res.status(400).json({ error: 'invalid_input' });
  if (typeof body.honeypot === 'string' && body.honeypot !== '') return res.status(403).json({ error: 'bot_check_failed' });

  let sid = typeof body.sessionId === 'string' ? body.sessionId : null;
  let role: Role = roleIn;
  let attemptsUsed = 0;

  try {
    if (sid) {
      // Follow-up round: the session id is the proof; Turnstile only runs on the first call.
      // Checks and counts the call in one statement, so parallel requests cannot pass the cap.
      const r = await db.execute({
        sql: `UPDATE verification_sessions SET answers_json = ?, verify_calls = verify_calls + 1
              WHERE id = ? AND consumed_at IS NULL AND expires_at > datetime('now') AND verify_calls < ?
              RETURNING role, attempts_used`,
        args: [JSON.stringify(answers), sid, LIMITS.maxFollowUps + 1],
      });
      const row = r.rows[0];
      if (!row) {
        // Only a refused request pays for a second query, to say why.
        const open = await db.execute({
          sql: `SELECT 1 FROM verification_sessions
                WHERE id = ? AND consumed_at IS NULL AND expires_at > datetime('now')`,
          args: [sid],
        });
        return open.rows.length
          ? res.status(429).json({ error: 'rate_limited' })
          : res.status(400).json({ error: 'invalid_input' });
      }
      role = row.role as Role;
      attemptsUsed = Number(row.attempts_used);
    } else {
      const ip = clientIp(req);
      if (!(await verifyTurnstile(body['cf-turnstile-response'] ?? body.turnstileToken, ip, TURNSTILE_ACTION))) return res.status(403).json({ error: 'bot_check_failed' });

      const hash = ipHash(ip);
      sid = randomUUID();
      // The hourly limit is part of the insert itself.
      const inserted = await db.execute({
        sql: `INSERT INTO verification_sessions (id, ip_hash, role, answers_json, expires_at)
              SELECT ?, ?, ?, ?, datetime('now', '+${LIMITS.sessionTtlMinutes} minutes')
              WHERE (SELECT COUNT(*) FROM verification_sessions
                     WHERE ip_hash = ? AND created_at > datetime('now', '-1 hour')) < ?`,
        args: [sid, hash, role, JSON.stringify(answers), hash, LIMITS.sessionsPerHour],
      });
      if (inserted.rowsAffected !== 1) return res.status(429).json({ error: 'rate_limited' });
    }

    const ai = await reviewAnswers(role, answers);

    if (ai && ai.relevance >= 2) {
      await db.execute({
        sql: `UPDATE verification_sessions
              SET relevance = ?, lang = ?, badge_label = ?, ai_headline = ?, ai_draft = ?, ai_failed = 0
              WHERE id = ?`,
        args: [ai.relevance, ai.lang, ai.badgeLabel, ai.headline, ai.draftQuote, sid],
      });
      return res.status(200).json({
        status: 'ready',
        sessionId: sid,
        relevance: ai.relevance,
        badgeLabel: ai.badgeLabel,
        headline: ai.headline,
        lang: ai.lang,
        draftQuote: ai.draftQuote,
        submitToken: signSubmitToken(sid),
      });
    }

    if (ai && attemptsUsed < LIMITS.maxFollowUps) {
      const used = attemptsUsed + 1;
      await db.execute({
        sql: 'UPDATE verification_sessions SET attempts_used = ?, relevance = ?, lang = ? WHERE id = ?',
        args: [used, ai.relevance, ai.lang, sid],
      });
      return res.status(200).json({
        status: 'needs_followup',
        sessionId: sid,
        followUpQuestion: ai.followUpQuestion ?? DEFAULT_FOLLOWUP,
        attemptsLeft: LIMITS.maxFollowUps - used,
      });
    }

    // AI failed, or the person is still vague after the follow-ups: they may write their own text.
    await db.execute({
      sql: 'UPDATE verification_sessions SET relevance = ?, lang = ?, ai_failed = ? WHERE id = ?',
      args: [ai?.relevance ?? 0, ai?.lang ?? null, ai ? 0 : 1, sid],
    });
    return res.status(200).json({
      status: 'fallback',
      sessionId: sid,
      draftQuote: null,
      badgeLabel: null,
      headline: null,
      submitToken: signSubmitToken(sid),
    });
  } catch (err) {
    console.error('verify-testimonial failed', err);
    return res.status(500).json({ error: 'server_error' });
  }
}
