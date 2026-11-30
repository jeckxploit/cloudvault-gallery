import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Konfigurasi PWA: manifest + service worker dibuat otomatis oleh vite-plugin-pwa.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-512-maskable.png'],
      manifest: {
        name: 'CloudVault Gallery',
        short_name: 'CloudVault',
        description: 'Galeri foto PWA dengan backup cloud dan pemulihan instan saat ganti perangkat.',
        lang: 'id',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        display_override: ['window-controls-overlay', 'standalone', 'minimal-ui'],
        orientation: 'portrait-primary',
        background_color: '#0b1020',
        theme_color: '#7c3aed',
        categories: ['photo', 'productivity'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        shortcuts: [
          { name: 'Unggah Foto', short_name: 'Unggah', url: '/?action=upload' },
          { name: 'Pulihkan dari Cloud', short_name: 'Pulihkan', url: '/?action=restore' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true
      },
      // Service worker juga aktif saat dev supaya alur install bisa dicoba di localhost.
      devOptions: { enabled: true, type: 'module' }
    })
  ],
  server: {
    host: true,
    port: 5173
  }
})
