import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /\/api\/v1\/fd-rates/,
            handler: 'NetworkFirst',
            options: { cacheName: 'fd-rates-cache', expiration: { maxAgeSeconds: 21600 } }
          },
          {
            urlPattern: /\/locales\//,
            handler: 'CacheFirst',
            options: { cacheName: 'i18n-cache', expiration: { maxAgeSeconds: 86400 } }
          }
        ],
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}']
      },
      manifest: {
        name: "GraminDhan AI — Vernacular FD Advisor",
        short_name: "GraminDhan",
        description: "Voice-first, multilingual Fixed Deposit advisor for rural & semi-urban Bharat",
        start_url: "/",
        display: "standalone",
        background_color: "#FFFBF2",
        theme_color: "#2D6A4F",
        orientation: "portrait",
        lang: "hi",
        icons: [
          {
            src: "/icons/icon-512x512.svg",
            sizes: "any",
            type: "image/svg+xml"
          },
          {
            src: "/icons/icon-512x512.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "maskable"
          },
          {
            src: "/favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any"
          }
        ]
      }
    })
  ]
});
