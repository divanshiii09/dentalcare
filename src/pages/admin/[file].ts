/**
 * /admin/config.yml — the Decap CMS configuration (flag `cms`). Only generated when the flag is on.
 * Source: src/components/features/cms/config.yml (checked by `npm run check:cms`).
 */
import type { APIRoute } from 'astro';
import { features } from '../../config/features';
import config from '../../components/features/cms/config.yml?raw';

export function getStaticPaths() {
  return features.cms ? [{ params: { file: 'config.yml' } }] : [];
}

export const GET: APIRoute = () => new Response(config, { headers: { 'content-type': 'text/yaml; charset=utf-8' } });
