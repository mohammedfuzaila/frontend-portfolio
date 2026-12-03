import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const proxyTarget = process.env.VITE_PROXY_TARGET || 'http://localhost:8000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/')
          if (!normalized.includes('/node_modules/')) return
          if (normalized.includes('/node_modules/recharts/')) {
            return 'vendor-charts'
          }
          if (normalized.includes('/node_modules/pdfjs-dist/')) {
            return 'vendor-pdf'
          }
          if (normalized.includes('/node_modules/framer-motion/')) {
            return 'vendor-motion'
          }
          if (
            normalized.includes('/node_modules/react/') ||
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/react-router/') ||
            normalized.includes('/node_modules/react-router-dom/') ||
            normalized.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react'
          }
          if (
            normalized.includes('/node_modules/lucide-react/') ||
            normalized.includes('/node_modules/react-icons/')
          ) {
            return 'vendor-icons'
          }
        },
      },
    },
  },
  server: {
    proxy: {
      // When VITE_API_URL is not set, proxy /api/* to local FastAPI/backend
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
        secure: false,
      },
      '/media': {
        target: proxyTarget,
        changeOrigin: true,
        secure: false,
      },
    },
  },
})

