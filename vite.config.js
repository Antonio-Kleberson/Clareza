// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // no Windows, evite tentar carregar 'fsevents' (só existe no macOS)
  optimizeDeps: {
    exclude: ['fsevents'],
  },
})
