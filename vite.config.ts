import { defineConfig, loadEnv, type Plugin } from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import checker from 'vite-plugin-checker';
import babel from '@rolldown/plugin-babel';

/**
 * Share previews need absolute URLs, so `%SITE_URL%` in index.html is replaced
 * with VITE_SITE_URL (for example https://devconnect.app). Without it the
 * tags fall back to root-relative paths, which browsers accept but most link
 * scrapers do not.
 */
const siteUrl = (url: string): Plugin => ({
  name: 'devconnect:site-url',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', url.replace(/\/+$/, ''))
});

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    siteUrl(loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL ?? ''),
    react(),
    babel({
      presets: [reactCompilerPreset()]
    }),
    tailwindcss(),
    checker({
      eslint: {
        lintCommand: 'eslint "./src/**/*.{ts,tsx}"'
      }
    })
  ],
  resolve: {
    tsconfigPaths: true
  },
  server: {
    open: true
  },
  css: {
    devSourcemap: true
  }
}));
