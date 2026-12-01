/**
 * Server side of the tap counter: `POST /api/event` for a Cloudflare Pages Function.
 *
 *   // functions/api/event.ts  (V1 owns functions/ — see progress.md → Integration requests)
 *   import { handleEventRequest } from '../../src/lib/analytics/handler';
 *   export const onRequestPost: PagesFunction<{ CLINIC_EVENTS?: AnalyticsEngineDataset }> = ({ request, env }) =>
 *     handleEventRequest(request, env);
 *
 * Counts go to a Workers Analytics Engine dataset bound as CLINIC_EVENTS (aggregate counts, no
 * cookies, no IP addresses stored). Without the binding the handler accepts and drops events.
 * The request body is never logged.
 */
import { parseEvent } from './events';

interface AnalyticsEngineLike {
  writeDataPoint(point: { blobs?: string[]; doubles?: number[]; indexes?: string[] }): void;
}

export interface EventEnv {
  CLINIC_EVENTS?: AnalyticsEngineLike;
}

const MAX_BYTES = 512;
const noContent = (status = 204) => new Response(null, { status, headers: { 'cache-control': 'no-store' } });

export async function handleEventRequest(request: Request, env: EventEnv = {}): Promise<Response> {
  if (request.method !== 'POST') return noContent(405);

  // Same-origin only.
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return noContent(403);

  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BYTES) return noContent(413);
  const text = await request.text();
  if (text.length > MAX_BYTES) return noContent(413);

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return noContent(400);
  }
  const evt = parseEvent(data);
  if (!evt) return noContent(400);

  env.CLINIC_EVENTS?.writeDataPoint({
    indexes: [evt.e],
    blobs: [evt.e, evt.p, evt.l, evt.w, evt.f ?? ''],
    doubles: [1],
  });
  return noContent();
}
