import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// BASE_PATH : sous-dossier où l'app est publiée (« /perzitsos/ » par exemple)
const base = process.env.BASE_PATH || '/'
const version = `${process.env.npm_package_version ?? '1'}+${process.env.GITHUB_SHA?.slice(0, 7) ?? 'local'}`

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(version) },
  server: { port: 5183, strictPort: true },
  preview: { port: 5184, strictPort: true },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Perzītsos, haut-valyrien',
        short_name: 'Perzītsos',
        description: 'Comprendre et écrire le haut-valyrien, une leçon de trois minutes à la fois.',
        lang: 'fr',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#2a1030',
        theme_color: '#2a1030',
        id: base,
        // ?barre=2 : icône ajoutée depuis que la page commence sous l'heure (voir src/lib/ecran.ts)
        start_url: `${base}?barre=2`,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Les sons ne sont pas ici : speech.ts les garde dans leur propre cache
        globPatterns: ['**/*.{js,css,html,png,svg,json,woff2}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
})
