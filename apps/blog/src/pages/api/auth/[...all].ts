import type { APIRoute } from 'astro'
import { getAuth } from '../../../lib/container'

export const prerender = false
export const ALL: APIRoute = ({ request }) => getAuth().handler(request)