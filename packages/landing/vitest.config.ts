import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    testTimeout: 30000,
    passWithNoTests: true,
    exclude: ['e2e/**', '**/node_modules/**'],
    server: {
      deps: {
        inline: [
          /@codemirror\//,
          /@lezer\//,
          /marked/,
          /dompurify/,
          /d3-force/,
          /d3-dispatch/,
          /d3-quadtree/,
          /d3-timer/,
        ],
      },
    },
  },
  resolve: {
    alias: [
      {
        find: /^@lodashx\/ts$/,
        replacement: fileURLToPath(new URL('./src/lib/lodashx/index.ts', import.meta.url)),
      },
      {
        find: '@',
        replacement: fileURLToPath(new URL('./src', import.meta.url)),
      },
    ],
  },
});
