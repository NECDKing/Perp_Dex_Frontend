import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api/graphql': {
          target: 'http://localhost:3001',
          rewrite: (path) => path.replace(/^\/api\/graphql/, '/graphql'),
          changeOrigin: true,
      }
    }
  }
})
