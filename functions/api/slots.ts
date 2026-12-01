/**
 * Cloudflare Pages Function: GET /api/slots — free appointment times for V3's slot picker
 * (flag `slotPicker`; docs/v3/scheduling.md). Answers 404 while the flag is off, so the live site
 * gains no endpoint until the picker is switched on.
 */
import { features } from '../../src/config/features';
import { handleSlotsRequest } from '../../src/lib/scheduling/handler';
import { createServerAdapter, type SchedulingEnv } from '../../src/lib/scheduling/server';

export const onRequestGet = ({ request, env }: { request: Request; env: SchedulingEnv }) =>
  features.slotPicker ? handleSlotsRequest(request, createServerAdapter(env)) : new Response(null, { status: 404 });
