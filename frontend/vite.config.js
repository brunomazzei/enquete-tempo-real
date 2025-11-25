import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuração do Vite para React
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000, // Porta do frontend
    proxy: {
      // Proxy para redirecionar requisições da API para o backend
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      },
      // Proxy para Socket.io
      '/socket.io': {
        target: 'http://localhost:3001',
        ws: true
      }
    }
  }
})

