import { canModerate } from '@gii/core/roles'
import { defineMiddleware } from 'astro:middleware'
import { getAuth } from './lib/container'

export const onRequest = defineMiddleware(async ({ url, request, locals, redirect, isPrerendered }, next) => {
  const path = url.pathname.replace(/\/$/, '')
  const moderatorOnly = path === '/review' || path.startsWith('/review/')
  const signInNeeded = moderatorOnly || path === '/account' || path === '/write'
  // A post page is public, but its author and moderators also see it before approval.
  if (isPrerendered || !(signInNeeded || path.startsWith('/community/'))) return next()

  const session = await getAuth().api.getSession({ headers: request.headers })
  if (!session) return signInNeeded ? redirect('/sign-in') : next()
  if (moderatorOnly && !canModerate(session.user.role)) return new Response('Not allowed', { status: 403 })
  locals.user = session.user
  const response = await next()
  response.headers.set('Cache-Control', 'private, no-store')
  return response
})
