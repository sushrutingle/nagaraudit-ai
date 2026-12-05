import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/complaints/transcribe-audio': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/complaints/analyze-photo': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/metro': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        bypass(req) {
          if ((req.headers.accept && req.headers.accept.includes('text/html')) || req.url === '/metro' || req.url === '/metro/') {
            return '/index.html';
          }
        },
      },
      '/parking': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        bypass(req) {
          if ((req.headers.accept && req.headers.accept.includes('text/html')) || req.url === '/parking' || req.url === '/parking/') {
            return '/index.html';
          }
        },
      },
    },
  },
})
