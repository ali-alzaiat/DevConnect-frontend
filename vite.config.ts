import { defineConfig } from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import checker from 'vite-plugin-checker';
import babel from '@rolldown/plugin-babel';
import { visualizer } from 'rollup-plugin-visualizer';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({
      presets: [reactCompilerPreset()]
    }),
    tailwindcss(),
    checker({
      eslint: {
        lintCommand: 'eslint "./src/**/*.{ts,tsx}"'
      }
    }),
    // Treemap of what each chunk is made of, written on every `vite build`.
    // Kept outside dist/ so it is never deployed. CI uploads it as an artifact.
    visualizer({
      filename: 'bundle-report/stats.html',
      template: 'treemap',
      gzipSize: true,
      brotliSize: true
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
});
