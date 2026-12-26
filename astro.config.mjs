import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://lakshmikirancm.github.io',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
});
