import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createHash } from 'node:crypto';

/** Sets CORS headers for allowed origins. Returns true when the request was a preflight and is finished. */
export function cors(req: VercelRequest, res: VercelResponse): boolean {
  const origin = req.headers.origin;
  const allowed = (process.env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export function bodyOf(req: VercelRequest): Record<string, unknown> {
  const b: unknown = req.body;
  if (b && typeof b === 'object') return b as Record<string, unknown>;
  if (typeof b === 'string') {
    try {
      const p: unknown = JSON.parse(b);
      if (p && typeof p === 'object') return p as Record<string, unknown>;
    } catch { /* fall through */ }
  }
  return {};
}

export function clientIp(req: VercelRequest): string {
  const fwd = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim();
  return fwd || String(req.headers['x-real-ip'] ?? '') || req.socket?.remoteAddress || 'unknown';
}

/** Never store raw IPs. The salt rotates daily, so hashes cannot be linked across days. */
export function ipHash(ip: string): string {
  const day = new Date().toISOString().slice(0, 10);
  return createHash('sha256').update(`${process.env.IP_HASH_SALT ?? ''}:${day}:${ip}`).digest('hex');
}

/**
 * Canonical Turnstile siteverify (Cloudflare "Spin" contract): success, expected action and an
 * approved frontend hostname must all match. Tokens are single-use, so a replay fails here.
 */
export async function verifyTurnstile(token: unknown, ip: string, expectedAction: string): Promise<boolean> {
  const local = !['production', 'preview'].includes(process.env.VERCEL_ENV ?? '')
  if (local && process.env.SKIP_TURNSTILE === '1') return true // local development only
  const secret = process.env.TURNSTILE_SECRET;
  const hostnames = new Set(
    (process.env.TURNSTILE_HOSTNAMES ?? '').split(',').map((h) => h.trim()).filter(Boolean),
  );
  if (!secret || hostnames.size === 0 || typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    return false;
  }
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    if (!r.ok) return false;
    const d = (await r.json()) as { success?: boolean; action?: string; hostname?: string };
    return d.success === true && d.action === expectedAction && typeof d.hostname === 'string' && hostnames.has(d.hostname);
  } catch {
    return false;
  }
}

/** Plain text only: strips tags and control characters, collapses whitespace, caps length. */
export function clean(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const wordCount = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;