import path from 'node:path'
import { defineConfig } from 'vitest/config'

// Pure lib/validation unit tests. No React DOM / jsdom required.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
