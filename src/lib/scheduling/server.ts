/**
 * Picks the server-side adapter for the `/api/slots` Vercel Function. Today only the mock exists; when the
 * clinic's practice-management software (PMS) is known, add `src/lib/scheduling/<vendor>.ts`
 * implementing `SchedulingAdapter` and return it here when its secrets are present.
 * See docs/v3/scheduling.md.
 */
import { site } from '../../config/site';
import { MockAdapter } from './mock';
import type { SchedulingAdapter } from './types';

export interface SchedulingEnv {
  /** Which adapter to use: "mock" (default) or a vendor name. */
  SCHEDULING_ADAPTER?: string;
  /** Vendor API credentials, set as Sensitive environment variables in the Vercel project — never in the repo. */
  PMS_API_URL?: string;
  PMS_API_KEY?: string;
}

export function createServerAdapter(env: SchedulingEnv = {}): SchedulingAdapter {
  switch (env.SCHEDULING_ADAPTER ?? 'mock') {
    case 'mock':
      return new MockAdapter({ hours: site.hours });
    // case '<vendor>': return new VendorAdapter({ url: env.PMS_API_URL!, key: env.PMS_API_KEY! });
    default:
      throw new Error(`Unknown SCHEDULING_ADAPTER "${env.SCHEDULING_ADAPTER}"`);
  }
}
