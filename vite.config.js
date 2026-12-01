import { defineConfig } from 'vite';
import vituum from 'vituum';
import pug from '@vituum/vite-plugin-pug';

export default defineConfig(({ command }) => ({
  // Relative base for the build: the same dist works on GitHub Pages (/landing-bang-olufsen/),
  // in npm run preview and in a local static server (Live Server / Live Preview)
  base: command === 'build' ? './' : '/',
  publicDir: 'public',
  plugins: [
    vituum({
      // Do not generate src/styles/*/+.css import files (they use @import, forbidden here)
      imports: { paths: [] },
      pages: {
        dir: './src/pages',
        root: './src',
        normalizeBasePath: true,
      },
    }),
    pug({
      root: './src',
      // Mixins are compiled before Pug reaches `doctype html` in the layout, so the HTML mode is
      // set explicitly: void elements without "/>" and boolean attributes without a value
      options: { doctype: 'html' },
    }),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // The bundle only connects styles: no module preload polyfill code in dist
    modulePreload: { polyfill: false },
  },
}));
