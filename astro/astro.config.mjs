import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://gentlebeam.it',
  base: '/gentletest',
  outDir: '../sito',
  output: 'static',
  build: {
    format: 'directory',
  },
});
