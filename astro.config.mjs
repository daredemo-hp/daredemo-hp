import { defineConfig } from 'astro/config';

// Cloudflare Pages にデプロイする際は、サブドメイン (xxx.pages.dev) が確定した後に
// site の値を書き換えてください（OGP / sitemap 用途）。
export default defineConfig({
  site: 'https://daredemo-hp.pages.dev',
  trailingSlash: 'ignore',
  build: {
    assets: 'assets'
  }
});
