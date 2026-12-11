import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }), // React Compiler: automatic memoization
    tailwindcss(),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  clearScreen: false, // keep Rust errors visible under `tauri dev`
  build: {
    outDir: '../build/frontend',
    emptyOutDir: true, // needed because it is outside the Vite root
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      // "ws": the terminal of the flows travels over a WebSocket.
      '/api': { target: 'http://127.0.0.1:8000', ws: true },
    },
  },
})
