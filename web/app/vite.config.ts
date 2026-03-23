import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  envDir: '..',
  envPrefix: 'RAILRIP_',
  server: {
    allowedHosts: ['demo.railrip.com'],
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
})
