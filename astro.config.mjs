// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // CLIENT: replace with the clinic's real domain before launch.
  site: 'https://example.com',
  // Every internal link ends with "/" (e.g. /treatments/root-canal-treatment/).
  trailingSlash: 'always',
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
