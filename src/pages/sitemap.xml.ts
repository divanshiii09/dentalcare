/**
 * XML sitemap with hreflang alternates (en-IN / hi-IN) for pages that exist in both languages.
 * Built from the page files, so pages V2/V3 add are included automatically. Excludes noindex
 * pages (styleguide, /book/received/, 404, V3's /v3-preview/, /register/, /admin/, and V4's staff desk /desk/).
 */
import type { APIRoute } from 'astro';
import { localizedPaths } from '../i18n/ui';

// V3's noindex routes (/v3-preview/, /register/, /admin/) exist only while their flags are on (V3-9).
const exclude = [/^\/styleguide\/$/, /\/book\/received\/$/, /^\/404\/$/, /^\/hi\//, /^\/v3-preview\//, /^\/register\//, /^\/admin\//, /^\/desk\//];

// Every page module under src/pages (static + dynamic routes resolved below).
const pages = import.meta.glob('./**/*.{astro,md}', { eager: true }) as Record<string, { getStaticPaths?: () => Promise<{ params: Record<string, string> }[]> }>;

async function allPaths(): Promise<string[]> {
  const out = new Set<string>();
  for (const [file, mod] of Object.entries(pages)) {
    let route = file.replace(/^\.\//, '/').replace(/\.(astro|md)$/, '').replace(/\/index$/, '');
    if (route.includes('[')) {
      if (!mod.getStaticPaths) continue;
      for (const { params } of await mod.getStaticPaths()) {
        let r = route;
        for (const [k, v] of Object.entries(params)) r = r.replace(`[...${k}]`, v ?? '').replace(`[${k}]`, v);
        out.add(`${r}/`.replace(/\/+/g, '/'));
      }
    } else {
      out.add(`${route}/`.replace(/\/+/g, '/'));
    }
  }
  return [...out].filter((p) => !exclude.some((re) => re.test(p))).sort();
}

export const GET: APIRoute = async ({ site }) => {
  const base = (site?.toString() ?? 'https://example.com/').replace(/\/$/, '');
  const hiPaths = new Set(localizedPaths.hi);
  const urls = (await allPaths()).map((path) => {
    const hasHi = hiPaths.has(path);
    const alt = hasHi
      ? [
          `    <xhtml:link rel="alternate" hreflang="en-IN" href="${base}${path}"/>`,
          `    <xhtml:link rel="alternate" hreflang="hi-IN" href="${base}/hi${path}"/>`,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${base}${path}"/>`,
        ].join('\n')
      : '';
    const entries = [`  <url>\n    <loc>${base}${path}</loc>${alt ? `\n${alt}` : ''}\n  </url>`];
    if (hasHi && path !== '/book/received/') entries.push(`  <url>\n    <loc>${base}/hi${path}</loc>\n${alt}\n  </url>`);
    return entries.join('\n');
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
