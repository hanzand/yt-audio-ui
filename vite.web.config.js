import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Web build: stubs out electron IPC so the app runs in a browser
export default defineConfig({
  plugins: [react()],
  base: '/',
  define: { 'window.__WEB_MODE__': 'true' },
  build: { outDir: 'dist-web', emptyOutDir: true },
})
