import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// TODO: set your real domain (also update `url` in src/data/site.ts and public/robots.txt)
export default defineConfig({
  site: 'https://sahanakaushar.com',
  output: 'static',
  integrations: [sitemap()],
  compressHTML: true,
});
