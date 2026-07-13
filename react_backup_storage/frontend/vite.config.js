import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/ApplicaitonPortal_php': {
        target: 'http://localhost:80',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
