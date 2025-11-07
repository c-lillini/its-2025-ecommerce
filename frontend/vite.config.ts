import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/items': {
        target: 'http://localhost:8901',
        changeOrigin: true,
      },
      '/orders': {
        target: 'http://localhost:8902',
        changeOrigin: true,
      },
    },
  },
})
