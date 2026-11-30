import type { APIRoute } from 'astro';

/** Allow everything except internal pages; point crawlers at the sitemap. */
export const GET: APIRoute = ({ site }) => {
  const base = (site?.toString() ?? 'https://example.com/').replace(/\/$/, '');
  const body = ['User-agent: *', 'Disallow: /styleguide/', 'Disallow: /book/received/', 'Disallow: /hi/book/received/', 'Disallow: /api/', '', `Sitemap: ${base}/sitemap.xml`, ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
