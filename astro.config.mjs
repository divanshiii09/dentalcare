// @ts-check
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';

/**
 * Vercel hosting (docs/vercel-hosting.md). Every page is prerendered to static HTML in dist/, as
 * before; only src/pages/api/* (prerender = false) runs as a Vercel Function. `astro build` writes the
 * whole deployable Build Output (.vercel/output/) locally; nothing here talks to Vercel.
 *
 * The adapter has no region option and also routes /_image/ and /_server-islands/ to the function,
 * which this site never uses (no on-demand images, no server islands). After the adapter has written
 * .vercel/output/, this integration pins every function to Mumbai and drops every function route
 * that is not /api/*, so those paths fall through to the static 404 page.
 */
const FUNCTION_REGION = 'bom1'; // Mumbai

/** @returns {import('astro').AstroIntegration} */
function vercelFunctionsOnlyForApi() {
  /** @type {URL} */
  let output;
  return {
    name: 'clinic:vercel-functions-only-for-api',
    hooks: {
      'astro:config:done': ({ config }) => {
        output = new URL('./.vercel/output/', config.root);
      },
      'astro:build:done': async ({ logger }) => {
        const functions = new URL('./functions/', output);
        /** @type {string[]} */
        let names = [];
        try {
          names = (await readdir(functions)).filter((n) => n.endsWith('.func'));
        } catch {
          return; // no on-demand routes in this build
        }
        if (names.length === 0) throw new Error('vercel: .vercel/output/functions/ has no .func folder');
        for (const name of names) {
          const file = new URL(`./${name}/.vc-config.json`, functions);
          const vc = JSON.parse(await readFile(file, 'utf8'));
          await writeFile(file, JSON.stringify({ ...vc, regions: [FUNCTION_REGION] }, null, '\t'));
        }
        const configFile = new URL('./config.json', output);
        const config = JSON.parse(await readFile(configFile, 'utf8'));
        const isFunctionRoute = (/** @type {{ dest?: string }} */ r) => typeof r.dest === 'string' && !r.dest.startsWith('/');
        const dropped = config.routes.filter((/** @type {{ src?: string, dest?: string }} */ r) => isFunctionRoute(r) && !r.src?.startsWith('^/api/'));
        config.routes = config.routes.filter((/** @type {object} */ r) => !dropped.includes(r));
        await writeFile(configFile, JSON.stringify(config, null, '\t'));
        logger.info(`function region ${FUNCTION_REGION}; dropped routes: ${dropped.map((r) => r.src).join(', ') || 'none'}`);
      },
    },
  };
}

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // CLIENT: replace with the clinic's real domain before launch.
  site: 'https://example.com',
  // Every internal link ends with "/" (e.g. /treatments/root-canal-treatment/). On Vercel the adapter
  // turns this into 308 redirects ("/fees" → "/fees/", "/api/book" → "/api/book/").
  trailingSlash: 'always',
  adapter: vercel({ maxDuration: 15 }),
  // Keep the static pages in dist/ (the adapter would otherwise move them to dist/client/); the
  // adapter copies them to .vercel/output/static/ for deployment.
  build: { client: './' },
  integrations: [vercelFunctionsOnlyForApi()],
  // /api/book does its own same-origin check (with ALLOWED_ORIGINS and a JSON / redirect reply);
  // Astro's built-in check would reject ALLOWED_ORIGINS with a plain-text 403.
  security: { checkOrigin: false },
  // Astro 7's HTML compressor deletes the space where a line of text meets an element on the next
  // line ("reviewed by<a>Dr X</a>" → "reviewed byDr X"). Off: costs < 1 KB gzipped per page.
  compressHTML: false,
  i18n: {
    // "hi" is the placeholder local language until the client confirms which one (see CLAUDE.md).
    locales: ['en', 'hi'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
