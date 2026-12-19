import { readFileSync } from 'node:fs';
process.env.TURSO_DATABASE_URL = 'file:/tmp/smoke.db';
process.env.TOKEN_SECRET = 'a'.repeat(32); process.env.ADMIN_LINK_SECRET = 'b'.repeat(32);
process.env.IP_HASH_SALT = 'salt'; process.env.SKIP_TURNSTILE = '1'; process.env.CHAT_API_KEY = 'x';
import { db } from '../api/_server/testimonials/_lib/db';
import verify from '../api/_server/testimonials/verify';
import submit from '../api/_server/testimonials/submit';
import list from '../api/testimonials';
import review from '../api/_server/testimonials/review';
import { signAdmin } from '../api/_server/testimonials/_lib/token';
import { verifyTurnstile } from '../api/_server/testimonials/_lib/security';
import { reviewAnswers } from '../api/_server/testimonials/_lib/gemini';

let geminiQueue: object[] = [];
let ts: object = { success: true, action: 'testimonial', hostname: 'greenimpactinnovators.works' };
let openaiMode = false;
const fetchCalls: string[] = [];
(globalThis as any).fetch = async (url: string) => {
  fetchCalls.push(String(url));
  if (String(url).includes('challenges.cloudflare.com')) return { ok: true, json: async () => ts };
  const payload = JSON.stringify(geminiQueue.shift());
  return { ok: true, json: async () => (openaiMode ? { choices: [{ message: { content: payload } }] } : { candidates: [{ content: { parts: [{ text: 'thinking...', thought: true }, { text: payload }] } }] }) };
};

const call = async (h: any, method: string, body: any = {}, query: any = {}) => {
  let status = 0, out: any; const headers: any = {};
  const res: any = { setHeader: (k: string, v: string) => (headers[k] = v), status(c: number) { status = c; return res; }, json(b: any) { out = b; return res; }, send(b: any) { out = b; return res; }, end() { return res; } };
  await h({ method, body, query, headers: {}, socket: { remoteAddress: '1.2.3.4' } }, res);
  return { status, out };
};
const ok = (c: boolean, m: string) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const ans = (t: string) => [{ questionId: 'q_interaction', question: 'How?', answer: t }, { questionId: 'q_moment', question: 'What?', answer: t }];

(async () => {
  for (const s of readFileSync('migrations/001_init.sql', 'utf8').split(/;\s*\n/).filter((x) => x.trim())) await db.execute(s);
  ok(true, 'migration applied');

  // vague -> 2 follow-ups -> fallback
  geminiQueue = [{ relevance: 1, lang: 'en', followUpQuestion: 'Which school?' }];
  let r = await call(verify, 'POST', { role: 'donor', answers: ans('nice org') });
  ok(r.out.status === 'needs_followup' && r.out.attemptsLeft === 1, 'first vague answer -> follow-up, 1 left');
  const sid = r.out.sessionId;
  geminiQueue = [{ relevance: 1, lang: 'en', followUpQuestion: 'Anything else?' }];
  r = await call(verify, 'POST', { sessionId: sid, role: 'donor', answers: ans('still vague') });
  ok(r.out.status === 'needs_followup' && r.out.attemptsLeft === 0, 'second vague -> follow-up, 0 left');
  geminiQueue = [{ relevance: 1, lang: 'en', followUpQuestion: 'Again?' }];
  r = await call(verify, 'POST', { sessionId: sid, role: 'donor', answers: ans('still vague') });
  ok(r.out.status === 'fallback' && !!r.out.submitToken, 'third vague -> fallback with token');
  r = await call(verify, 'POST', { sessionId: sid, role: 'donor', answers: ans('again') });
  ok(r.status === 429, 'session capped after 3 calls (429)');

  // AI down -> fallback
  geminiQueue = [null as any];
  r = await call(verify, 'POST', { role: 'visitor', answers: ans('x y z') });
  ok(r.out.status === 'fallback', 'AI failure -> fallback');

  // Swahili, ready, anonymous submit
  const draft = 'Nimeona watoto wakipata chakula shuleni Kisumu kila siku, na mahudhurio yameongezeka sana. Ni jambo la kutia moyo kuona jamii ikishirikiana kwa dhati kwa ajili ya watoto wetu.';
  geminiQueue = [{ relevance: 3, lang: 'sw', badgeLabel: 'Forest Garden Partner', headline: 'Chakula kinawarudisha watoto shuleni', draftQuote: draft }];
  r = await call(verify, 'POST', { role: 'parent', answers: ans('Mtoto wangu anakula shuleni') });
  ok(r.out.status === 'ready' && r.out.badgeLabel === 'Forest Garden Partner', 'ready with badge + headline');
  const token = r.out.submitToken;
  const body = { submitToken: token, finalText: draft, headline: 'Chakula kinawarudisha watoto shuleni', anonymous: true, displayName: 'Secret Name', location: 'Kisumu', consentPublish: true, consentDataStorage: true };
  r = await call(submit, 'POST', { ...body, submitToken: 'bad.token' });
  ok(r.status === 401, 'bad token rejected');
  geminiQueue = [{ lang: 'sw', quoteEn: 'I have seen children getting food at school in Kisumu every day, and attendance has risen a lot. It is encouraging to see the community work together for our children.', headlineEn: 'Meals bring children back to school' }];
  r = await call(submit, 'POST', body);
  ok(r.status === 201, 'anonymous submit -> 201');
  r = await call(submit, 'POST', body);
  ok(r.status === 409, 'token is single-use (409)');
  const row = (await db.execute('SELECT * FROM testimonials')).rows[0];
  ok(row.display_name === null && row.public_label === 'A parent from Kisumu' && row.status === 'pending', 'anonymous: no name stored, label = ' + row.public_label);
  ok(!JSON.stringify(row).includes('Secret Name'), 'name appears nowhere in the row');

  r = await call(list, 'GET');
  ok(r.out.items.length === 0, 'pending rows are not public');
  const exp = Math.floor(Date.now() / 1000) + 600; const id = String(row.id);
  r = await call(review, 'GET', {}, { id, exp: String(exp), sig: 'wrong' });
  ok(r.status === 401, 'bad admin signature rejected');
  r = await call(review, 'GET', {}, { id, exp: String(exp), sig: signAdmin(id, exp) });
  ok(r.status === 200 && r.out.includes('A parent from Kisumu'), 'review page renders');
  r = await call(review, 'POST', { id, exp: String(exp), sig: signAdmin(id, exp), action: 'approve', final_text_en: String(row.final_text_en), headline_en: String(row.headline_en) });
  ok(r.status === 200, 'approve');
  r = await call(list, 'GET');
  ok(r.out.items.length === 1 && r.out.count === 1 && r.out.items[0].quote.startsWith('I have seen') && r.out.items[0].publicLabel === 'A parent from Kisumu', 'public list shows English + anonymous label');
  ok(!('display_name' in r.out.items[0]), 'public payload has no name field');

  // DB refuses approval without English
  await db.execute({ sql: `INSERT INTO verification_sessions (id, ip_hash, role, answers_json, expires_at) VALUES ('s9','h','donor','[]',datetime('now','+1 hour'))` });
  let blocked = false;
  try { await db.execute({ sql: `INSERT INTO testimonials (id,session_id,role,verification,final_text,public_label,consent_publish,consent_storage,status) VALUES ('t9','s9','donor','unverified','twenty chars at least here','A donor',1,1,'approved')` }); } catch { blocked = true; }
  ok(blocked, 'DB refuses approved row without English copy');

  // Turnstile: canonical siteverify checks
  process.env.SKIP_TURNSTILE = '0'; process.env.TURNSTILE_SECRET = 'sec'; process.env.TURNSTILE_HOSTNAMES = 'greenimpactinnovators.works,www.greenimpactinnovators.works';
  ok(await verifyTurnstile('tok', '1.1.1.1', 'testimonial') === true, 'turnstile: valid token accepted');
  ts = { success: true, action: 'login', hostname: 'greenimpactinnovators.works' };
  ok(await verifyTurnstile('tok', '1.1.1.1', 'testimonial') === false, 'turnstile: wrong action rejected');
  ts = { success: true, action: 'testimonial', hostname: 'localhost' };
  ok(await verifyTurnstile('tok', '1.1.1.1', 'testimonial') === false, 'turnstile: unapproved hostname rejected');
  ts = { success: false, 'error-codes': ['timeout-or-duplicate'] };
  ok(await verifyTurnstile('tok', '1.1.1.1', 'testimonial') === false, 'turnstile: replayed token rejected');
  ts = { success: true, action: 'testimonial', hostname: 'greenimpactinnovators.works' };
  ok(await verifyTurnstile('x'.repeat(2049), '1.1.1.1', 'testimonial') === false, 'turnstile: oversize token rejected');
  ok(await verifyTurnstile(undefined, '1.1.1.1', 'testimonial') === false, 'turnstile: missing token rejected');
  const savedHosts = process.env.TURNSTILE_HOSTNAMES; process.env.TURNSTILE_HOSTNAMES = '';
  ok(await verifyTurnstile('tok', '1.1.1.1', 'testimonial') === false, 'turnstile: no hostname allowlist -> reject');
  process.env.TURNSTILE_HOSTNAMES = savedHosts;
  fetchCalls.length = 0;
  r = await call(verify, 'POST', { role: 'donor', answers: ans('hello there') });
  ok(r.status === 403 && r.out.error === 'bot_check_failed', 'endpoint: first call without a token -> 403');
  ok(!fetchCalls.some((u) => !u.includes('challenges')), 'endpoint: no LLM call made before the bot check');
  geminiQueue = [{ relevance: 2, lang: 'en', badgeLabel: 'Donor', headline: 'Glad to help grow trees', draftQuote: 'I donated to the school forest garden at St. Mary\'s Nyalenda and I love seeing the seedlings grow. It feels good to support learners who are growing food and trees together in Kisumu.' }];
  r = await call(verify, 'POST', { role: 'donor', answers: ans('I donated'), 'cf-turnstile-response': 'tok' });
  ok(r.out.status === 'ready', 'endpoint: valid Turnstile token (cf-turnstile-response) -> proceeds');
  process.env.SKIP_TURNSTILE = '1';

  // LLM client: OpenAI-compatible URL and Gemini native URL both work, thought parts are ignored
  openaiMode = true; process.env.CHAT_API_URL = 'https://example.test/v1beta/openai/chat/completions';
  geminiQueue = [{ relevance: 1, lang: 'sw', followUpQuestion: 'Ulitembelea shule gani?' }];
  const rv = await reviewAnswers('donor', ans('sawa'));
  ok(rv?.relevance === 1 && fetchCalls.at(-1) === 'https://example.test/v1beta/openai/chat/completions', 'LLM: OpenAI-compatible URL works');
  openaiMode = false; process.env.CHAT_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
  geminiQueue = [{ relevance: 1, lang: 'en', followUpQuestion: 'More?' }];
  const rv2 = await reviewAnswers('donor', ans('ok'));
  ok(rv2?.relevance === 1 && fetchCalls.at(-1)!.endsWith('/gemini-2.5-flash:generateContent'), 'LLM: Gemini native URL built from base + CHAT_MODEL');
  console.log(process.exitCode ? 'SOME FAILED' : 'ALL PASSED');
})();
