import React from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App.jsx'
import { GalleryProvider } from './store/GalleryContext.jsx'
import './index.css'

// Service worker mendaftar otomatis; pembaruan langsung diaktifkan (registerType: autoUpdate).
registerSW({ immediate: true })

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GalleryProvider>
      <App />
    </GalleryProvider>
  </React.StrictMode>
)
