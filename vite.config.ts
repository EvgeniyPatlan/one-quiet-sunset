import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  // Polling works even when the machine has no file-watch slots left.
  server: { watch: { usePolling: true, interval: 500 } },
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/game/**', 'src/content/**', 'src/ui/**'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
