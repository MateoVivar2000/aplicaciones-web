import { fileURLToPath, URL } from 'node:url'
import process from 'node:process'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  // Origen de la API leído de la variable de entorno (no quemado en el código)
  const apiOrigin = env.VITE_API_URL ? new URL(env.VITE_API_URL).origin : 'http://localhost:3000'
  // RegExp literal: el service worker no puede leer variables de este archivo
  const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const apiTareasRegex = new RegExp(`^${escapar(apiOrigin)}/api/tareas$`)

  return {
    plugins: [
      vue(),
      // Las devtools solo se cargan en desarrollo, nunca en el build de producción
      command === 'serve' && vueDevTools(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'Gestión de tareas',
          short_name: 'Tareas',
          description: 'SPA/PWA de gestión de tareas (Aplicaciones Web, UPS)',
          lang: 'es',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          theme_color: '#0b3d91',
          background_color: '#f6f8fa',
          icons: [
            { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
            {
              src: 'pwa-maskable-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,png,svg,ico}'],
          navigateFallback: '/index.html',
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            {
              // Solo GET de la lista de tareas. POST/PUT/DELETE y /uploads nunca se cachean.
              urlPattern: apiTareasRegex,
              handler: 'NetworkFirst',
              method: 'GET',
              options: {
                cacheName: 'api-tareas',
                networkTimeoutSeconds: 4,
                expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 },
                cacheableResponse: { statuses: [200] },
              },
            },
          ],
        },
      }),
    ].filter(Boolean),
    build: {
      sourcemap: false,
      // Separa Vue/Router en su propio chunk: cambia poco y se cachea más tiempo
      rolldownOptions: {
        output: {
          advancedChunks: {
            groups: [{ name: 'vendor', test: /node_modules[\\/](vue|@vue|vue-router)/ }],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
