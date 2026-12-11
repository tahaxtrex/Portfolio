import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  base: process.env.PORTFOLIO_BASE ?? '/Portfolio',
  build: { format: 'file' },
  devToolbar: { enabled: false }
});
