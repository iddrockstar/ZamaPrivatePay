import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()], // ← DOAR REACT – TAILWIND NU ARE PLUGIN VITE!

  define: {
    global: 'globalThis'  // Fix pentru Zama FHEVM
  },

  resolve: {
    alias: {
      'fhevmjs': 'fhevmjs/dist/index.js'  // Rezolvă eroarea Missing specifier
    }
  },

  optimizeDeps: {
    exclude: ['fhevmjs']  // Evită crash-ul la pre-bundling
  },

  server: {
    host: '0.0.0.0',
    port: 5173
  }
})