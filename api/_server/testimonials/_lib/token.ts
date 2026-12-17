import { createHmac, timingSafeEqual } from 'node:crypto';

const mac = (data: string, secret: string) => createHmac('sha256', secret).update(data).digest('base64url');

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function secret(name: 'TOKEN_SECRET' | 'ADMIN_LINK_SECRET'): string {
  const s = process.env[name];
  if (!s || s.length < 16) throw new Error(`${name} is not set`);
  return s;
}

/** The token only carries the session id and an expiry. Everything else is read from the session row. */
export function signSubmitToken(sid: string, ttlSeconds = 30 * 60): string {
  const payload = Buffer.from(JSON.stringify({ sid, exp: Math.floor(Date.now() / 1000) + ttlSeconds })).toString('base64url');
  return `${payload}.${mac(payload, secret('TOKEN_SECRET'))}`;
}

export function verifySubmitToken(token: unknown): { sid: string } | null {
  if (typeof token !== 'string') return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig || !same(sig, mac(payload, secret('TOKEN_SECRET')))) return null;
  try {
    const { sid, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { sid?: unknown; exp?: unknown };
    if (typeof sid !== 'string' || typeof exp !== 'number' || exp < Date.now() / 1000) return null;
    return { sid };
  } catch {
    return null;
  }
}

export const signAdmin = (id: string, exp: number) => mac(`review:${id}:${exp}`, secret('ADMIN_LINK_SECRET'));

export function verifyAdmin(id: string, exp: number, sig: string): boolean {
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false;
  return same(sig, signAdmin(id, exp));
}