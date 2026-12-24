import { defineConfig } from 'vite'
export default defineConfig({ server: { proxy: { '/api/ws': { target: 'ws://localhost:8787', ws: true } } }, build: { target: 'es2022', chunkSizeWarningLimit: 1200 } })
