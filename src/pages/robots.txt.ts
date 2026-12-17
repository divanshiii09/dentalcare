import type { APIRoute } from 'astro';

/** Allow everything except internal pages (incl. the staff desk, /desk/); point crawlers at the sitemap. */
export const GET: APIRoute = ({ site }) => {
  const base = (site?.toString() ?? 'https://example.com/').replace(/\/$/, '');
  const body = ['User-agent: *', 'Disallow: /styleguide/', 'Disallow: /book/received/', 'Disallow: /hi/book/received/', 'Disallow: /api/', 'Disallow: /desk/', '', `Sitemap: ${base}/sitemap.xml`, ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
