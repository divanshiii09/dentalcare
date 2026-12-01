/**
 * Cloudflare Pages Function: POST /api/event — first-party tap counts for V3's analytics (flag
 * `analytics`; src/lib/analytics/). No form values, names or phone numbers are ever accepted.
 * Answers 404 while the flag is off. Needs the CLINIC_EVENTS Analytics Engine binding in
 * wrangler.toml once analytics goes live (without it, events are accepted and dropped).
 */
import { features } from '../../src/config/features';
import { handleEventRequest, type EventEnv } from '../../src/lib/analytics/handler';

export const onRequestPost = ({ request, env }: { request: Request; env: EventEnv }) =>
  features.analytics ? handleEventRequest(request, env) : new Response(null, { status: 404 });
