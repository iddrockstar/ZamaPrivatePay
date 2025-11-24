import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import wasm from 'vite-plugin-wasm'

export default defineConfig({
  plugins: [react(), wasm()],  // Nou: pentru SDK WASM
  define: {
    global: 'globalThis',  // Fix pentru browser compatibility
  },
})
