# GII testimonial backend

Endpoints (Vercel serverless, Turso, Gemini 2.5 Flash):

| Route | Purpose |
|---|---|
| `POST /api/verify-testimonial` | Interview answers in, follow-up question or draft + `submitToken` out |
| `POST /api/submit-testimonial` | Saves a `pending` testimonial (needs a valid, unused token) |
| `GET/POST /api/admin/review` | Signed-link review page: approve or reject, edit English copy |
| `GET /api/testimonials` | Approved testimonials, English only |
| `GET /api/cron/cleanup` | Daily housekeeping (Vercel cron) |

## Setup
1. `npm install`
2. Create a Turso database and run `migrations/001_init.sql` (`turso db shell <db> < migrations/001_init.sql`).
3. Copy `.env.example` to `.env.local` and fill it in. Generate secrets with `openssl rand -hex 32`.
4. `npm run smoke` runs an end-to-end test with a stubbed Gemini (no keys needed).
5. `vercel dev` for local runs. Set `SKIP_TURNSTILE=1` locally only.
6. Deploy. Set the same variables in the Vercel project settings.

The model checks answers against `api/_lib/knowledge.ts`. That file is a copy of the chat widget's `knowledge.ts`. If both live in one repo, delete the copy and import the shared file instead, so the two never drift.

## Turnstile
- Action name: `testimonial`. Set `data-action="testimonial"` on the widget.
- Site key (public): `0x4AAAAAAGzx2wJVcnvpGm1e`
- Send the token as `cf-turnstile-response` (or `turnstileToken`) in the first `/api/verify-testimonial` call of a session. Follow-up calls use the session id instead.
- Tokens are single-use: render the widget explicitly, keep its id, and call `turnstile.reset(widgetId)` whenever a new session starts.
- The server checks success, the action and the hostname (`TURNSTILE_HOSTNAMES`). Never put `localhost` in the production value.