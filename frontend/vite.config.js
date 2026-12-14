import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// AI-assisted Vitest configuration for automated frontend testing.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
    clearMocks: true,
  },
})
