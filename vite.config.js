import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import webManifest from './config/web-manifest.json'

// Konfigurasi PWA: manifest + service worker dibuat otomatis oleh vite-plugin-pwa.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Nama file statis yang stabil dipakai Bubblewrap/Digital Asset Links di produksi.
      manifestFilename: 'manifest.json',
      includeAssets: ['icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-512-maskable.png'],
      // Satu sumber kebenaran manifest: dipakai Vite dan server lokal Bubblewrap.
      manifest: webManifest,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true
      },
      // Service worker juga aktif saat dev supaya perilaku offline bisa dicoba di localhost.
      devOptions: { enabled: true, type: 'module' }
    })
  ],
  server: {
    host: true,
    port: 5173
  }
})
