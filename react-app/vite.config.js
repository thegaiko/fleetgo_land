import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/ico': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/dashboard_api.php': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/vid_dev.mp4': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
