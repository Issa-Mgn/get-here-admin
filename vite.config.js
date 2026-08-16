import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,   // expose sur 0.0.0.0 → accessible depuis le réseau local
    port: 5173,
  },
})
