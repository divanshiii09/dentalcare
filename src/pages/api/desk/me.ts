/**
 * GET /api/desk/me/ → Staff (src/lib/desk/types.ts). The desk UI calls it first:
 * 503 = no database configured → demo mode; 401 = sign in; 403 = not on the staff list.
 */
import type { APIRoute } from 'astro';
import { json, methodNotAllowed, withStaff } from '../../../lib/desk/server/index.ts';

export const prerender = false;

export const GET: APIRoute = ({ request }) => withStaff(request, async ({ staff }) => json(200, staff));

export const ALL: APIRoute = () => methodNotAllowed('GET');
