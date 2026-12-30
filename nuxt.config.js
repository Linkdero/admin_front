import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

const projectRoot = path.dirname(fileURLToPath(import.meta.url))
const backendRoot = path.resolve(projectRoot, '../admin_api')
const backendWatchDirs = ['app', 'routes', 'database', 'config', 'bootstrap']
  .map((directory) => path.join(backendRoot, directory))

function watchLaravelBackend() {
  return {
    name: 'watch-laravel-backend',
    apply: 'serve',
    configureServer(server) {
      server.watcher.add(backendWatchDirs)

      const reloadOnPhpChange = (file) => {
        if (!file.endsWith('.php')) {
          return
        }

        if (!backendWatchDirs.some((directory) => file.startsWith(directory))) {
          return
        }

        server.ws.send({ type: 'full-reload' })
      }

      server.watcher.on('change', reloadOnPhpChange)
      server.watcher.on('add', reloadOnPhpChange)
      server.watcher.on('unlink', reloadOnPhpChange)
    },
  }
}

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: false,
  devtools: { enabled: true },

  modules: ['@nuxt/icon', '@pinia/nuxt'],

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss(), watchLaravelBackend()],
  },

  icon: {
    mode: 'svg',
    serverBundle: {
      collections: ['lucide', 'ph', 'mdi'],
    },
    clientBundle: {
      scan: true,
    },
  },

  runtimeConfig: {
    // Server-only: never move this value into runtimeConfig.public.
    backendUrl: process.env.NUXT_BACKEND_URL || 'http://127.0.0.1:8000',
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'es',
        class: 'h-full light',
        'data-kt-theme': 'true',
        'data-kt-theme-mode': 'light',
      },
      bodyAttrs: {
        class: 'antialiased flex h-full text-base text-foreground bg-background demo1 kt-sidebar-fixed kt-header-fixed',
      },
      title: 'Admin · Panel de control',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, shrink-to-fit=no' },
        { name: 'description', content: 'Panel de administración SPA para el ERP.' },
        { name: 'theme-color', content: '#1b84ff' },
      ],
      script: [
        {
          innerHTML: `(function(){try{var t=localStorage.getItem('kt-theme')||document.documentElement.getAttribute('data-kt-theme-mode')||'light';if(t==='system'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.classList.remove('light','dark');document.documentElement.classList.add(t);document.documentElement.setAttribute('data-kt-theme-mode',t)}catch(e){}})();`,
        },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/metronic/assets/media/app/favicon-32x32.png' },
        { rel: 'stylesheet', href: '/metronic/assets/vendors/keenicons/styles.bundle.css' },
        { rel: 'stylesheet', href: '/metronic/assets/css/styles.css' },
      ],
    },
  },
})
