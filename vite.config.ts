import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  // Polling works even when the machine has no file-watch slots left.
  server: { watch: { usePolling: true, interval: 500 } },
  // Postgres finds its own files next to itself, so it must not be pre-bundled.
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  worker: { format: 'es' },
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/game/**', 'src/content/**', 'src/ui/**', 'src/sql/**', 'src/sound/**', 'src/games/**'],
      // Runs only inside a browser worker; the browser tests cover it.
      exclude: ['src/sql/worker.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
