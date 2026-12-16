/**
 * GET /api/slots — free appointment times for V3's slot picker (flag `slotPicker`;
 * docs/v3/scheduling.md). Runs on demand in the same Vercel Function as /api/book. Answers 404
 * while the flag is off, so the live site gains no endpoint until the picker is switched on.
 */
import type { APIRoute } from 'astro';
import { features } from '../../config/features';
import { handleSlotsRequest } from '../../lib/scheduling/handler';
import { createServerAdapter, type SchedulingEnv } from '../../lib/scheduling/server';

export const prerender = false;

/** SCHEDULING_ADAPTER / PMS_API_URL / PMS_API_KEY, read at request time from the function's environment. */
function schedulingEnv(): SchedulingEnv {
  const e = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  return { SCHEDULING_ADAPTER: e.SCHEDULING_ADAPTER, PMS_API_URL: e.PMS_API_URL, PMS_API_KEY: e.PMS_API_KEY };
}

export const GET: APIRoute = ({ request }) =>
  features.slotPicker ? handleSlotsRequest(request, createServerAdapter(schedulingEnv())) : new Response(null, { status: 404 });
