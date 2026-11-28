import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'path'
import process from 'node:process'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function readDotEnvApiUrl() {
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, '.env'), 'utf8')
    const match = raw.match(/^\s*VITE_API_URL\s*=\s*(.+)$/m)
    return match ? match[1].trim().replace(/^["']|["']$/g, '') : undefined
  } catch {
    return undefined
  }
}

const dotEnvApiUrl = readDotEnvApiUrl()

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  ...(dotEnvApiUrl
    ? { define: { 'import.meta.env.VITE_API_URL': JSON.stringify(dotEnvApiUrl) } }
    : {}),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'redux-vendor': ['react-redux', '@reduxjs/toolkit'],
          'axios-vendor': ['axios'],
        }
      }
    },
    chunkSizeWarningLimit: 1000,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'react-redux', '@reduxjs/toolkit']
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  }
})
