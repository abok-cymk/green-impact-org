import { canModerate } from '@gii/core/roles'
import { defineMiddleware } from 'astro:middleware'
import { getAuth } from './lib/container'

export const onRequest = defineMiddleware(async ({ url, request, locals, redirect, isPrerendered }, next) => {
  const path = url.pathname.replace(/\/$/, '')
  const moderatorOnly = path === '/review' || path.startsWith('/review/')
  if (isPrerendered || !(moderatorOnly || path === '/account' || path === '/write')) return next()

  const session = await getAuth().api.getSession({ headers: request.headers })
  if (!session) return redirect('/sign-in')
  if (moderatorOnly && !canModerate(session.user.role)) return new Response('Not allowed', { status: 403 })
  locals.user = session.user
  const response = await next()
  response.headers.set('Cache-Control', 'private, no-store')
  return response
})
