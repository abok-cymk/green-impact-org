import { createClient, type Client } from '@libsql/client'
import { checkRules, checkWithAI, validate, type Draft } from './check'
import { alertModerators } from './notify'

let client: Client | undefined
const db = () => (client ??= createClient({ url: process.env.TURSO_DATABASE_URL!, authToken: process.env.TURSO_AUTH_TOKEN }))

const DAILY_LIMIT = 3

export async function hasConfirmedAge(userId: string) {
  const r = await db().execute({ sql: 'SELECT 1 FROM posting_consents WHERE user_id = ?', args: [userId] })
  return r.rows.length > 0
}

export async function submitPost(userId: string, draft: Draft, confirmedAge: boolean) {
  if (process.env.POSTING_ENABLED === '0') return { error: 'Posting is paused. Try again later.' }
  const known = await hasConfirmedAge(userId)
  if (!known && !confirmedAge) return { error: 'You must confirm that you are 18 or older.' }
  const invalid = validate(draft)
  if (invalid) return { error: invalid }

  // Insert first (always held), counting in the same statement so parallel requests cannot pass the limit.
  const id = crypto.randomUUID()
  const inserted = await db().execute({
    sql: `INSERT INTO posts (id, author_id, title, body_md)
          SELECT ?, ?, ?, ?
          WHERE NOT EXISTS (SELECT 1 FROM posts WHERE author_id = ? AND title = ? AND body_md = ? AND status != 'rejected')
            AND (SELECT count(*) FROM posts WHERE author_id = ? AND created_at > datetime('now', '-1 day')) < ?`,
    args: [id, userId, draft.title, draft.body, userId, draft.title, draft.body, userId, DAILY_LIMIT],
  })
  if (!inserted.rowsAffected) {
    // A repeat click or resend: point to the copy already saved, with no second check or alert.
    const same = await db().execute({
      sql: "SELECT id, status FROM posts WHERE author_id = ? AND title = ? AND body_md = ? AND status != 'rejected' LIMIT 1",
      args: [userId, draft.title, draft.body],
    })
    if (same.rows[0]) return { id: String(same.rows[0].id), status: String(same.rows[0].status) }
  }
  if (!inserted.rowsAffected) return { error: `You can send ${DAILY_LIMIT} posts a day. Try again tomorrow.` }
  if (!known) {
    await db().execute({ sql: 'INSERT OR IGNORE INTO posting_consents (user_id) VALUES (?)', args: [userId] })
  }

  const rules = checkRules(draft)
  // Text the rules flag (such as contact details) is not sent to the AI provider.
  const verdicts = rules.ok ? [rules, await checkWithAI(draft)] : [rules]
  const publish = process.env.AI_AUTOPUBLISH === '1' && verdicts.every((v) => v.ok)

  await db().batch([
    ...verdicts.map((v) => ({
      sql: 'INSERT INTO moderation_events (post_id, revision, actor, action, reason, model) VALUES (?, 1, ?, ?, ?, ?)',
      args: [id, v.actor, v.ok ? 'pass' : 'flag', v.reason, v.model ?? null],
    })),
    ...(publish ? [{ sql: "UPDATE posts SET status = 'published' WHERE id = ?", args: [id] }] : []),
  ], 'write')

  if (!publish) await alertModerators(id)
  return { id, status: publish ? 'published' : 'held' }
}

export async function heldPosts() {
  const [posts, events] = await db().batch([
    "SELECT p.id, p.title, p.body_md, p.revision, p.created_at, u.email FROM posts p JOIN user u ON u.id = p.author_id WHERE p.status = 'held' ORDER BY p.created_at LIMIT 50",
    "SELECT e.post_id, e.actor, e.action, e.reason FROM moderation_events e JOIN posts p ON p.id = e.post_id WHERE p.status = 'held' ORDER BY e.id",
  ], 'read')
  return posts.rows.map((p) => ({ ...p, events: events.rows.filter((e) => e.post_id === p.id) }))
}

/** Returns false if the post was already decided or has changed since the moderator read it. */
export async function decide(moderatorId: string, postId: string, revision: number, decision: 'published' | 'rejected', reason: string) {
  if (decision === 'rejected' && !reason) return false
  const [logged] = await db().batch([
    {
      sql: `INSERT INTO moderation_events (post_id, revision, actor, action, reason)
            SELECT id, revision, ?, ?, ? FROM posts WHERE id = ? AND revision = ? AND status = 'held'`,
      args: [moderatorId, decision, reason || 'approved', postId, revision],
    },
    { sql: "UPDATE posts SET status = ? WHERE id = ? AND revision = ? AND status = 'held'", args: [decision, postId, revision] },
  ], 'write')
  return logged!.rowsAffected === 1
}

export async function myPosts(userId: string) {
  const r = await db().execute({ sql: 'SELECT id, title, status FROM posts WHERE author_id = ? ORDER BY created_at DESC LIMIT 20', args: [userId] })
  return r.rows
}

export async function publishedPosts() {
  const r = await db().execute("SELECT id, title, created_at FROM posts WHERE status = 'published' ORDER BY created_at DESC LIMIT 50")
  return r.rows
}

/** Published posts are public. Others are visible only to their author and to moderators. */
export async function viewPost(id: string, userId = '', moderator = false) {
  const r = await db().execute({
    sql: "SELECT title, body_md, status FROM posts WHERE id = ? AND (status = 'published' OR author_id = ? OR ?)",
    args: [id, userId, moderator ? 1 : 0],
  })
  return r.rows[0]
}
