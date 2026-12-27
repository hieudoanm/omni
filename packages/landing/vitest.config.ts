import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.d.ts',
        'src/test-stubs/**',
        'src/test-utils/**',
        'src/**/data/scripts/**',
        'src/**/_shared/scripts/**',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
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
        find: 'next/font/google',
        replacement: fileURLToPath(
          new URL('./src/test-stubs/next-font-google.ts', import.meta.url),
        ),
      },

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
