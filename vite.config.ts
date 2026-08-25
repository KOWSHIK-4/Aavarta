import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/Aavarta/',
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
})
