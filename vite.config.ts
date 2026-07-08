import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['gabond-icon.svg'],
      manifest: {
        name: 'Gabond',
        short_name: 'Gabond',
        description: 'Online kortspel — 104 kort, 3–8 spelare',
        theme_color: '#0d4a2e',
        background_color: '#0d4a2e',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        lang: 'sv',
        icons: [
          {
            src: 'gabond-icon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: 'gabond-icon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
      },
    }),
  ],
  server: {
    proxy: {
      '/socket.io': {
        target: 'http://localhost:3001',
        ws: true,
      },
    },
  },
})
