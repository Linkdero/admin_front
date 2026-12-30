<script>
import { useSystemStore } from '~/stores/system'
import { formatClock, formatDuration } from '~/utils/format'

export default {
  name: 'DashboardPage',

  data() {
    return {
      stack: [
        { name: 'Nuxt 4 · SPA', detail: 'ssr: false, rutas y auto-imports', icon: 'ki-element-11' },
        { name: 'Vue 3 · Options API', detail: 'JavaScript puro, sin TypeScript', icon: 'ki-code' },
        { name: 'Vite · HMR', detail: 'Recarga de código al instante', icon: 'ki-arrows-circle' },
        { name: 'Tailwind CSS 4', detail: 'Utilidades y tokens del tema', icon: 'ki-technology-4' },
        { name: 'Metronic 9.6 + Iconify', detail: 'Keenicons, Lucide, Phosphor y MDI', icon: 'ki-abstract-26' },
        { name: 'Pinia + Nitro', detail: 'Estado global y proxy /backend', icon: 'ki-folder' },
      ],
    }
  },

  computed: {
    system() {
      return useSystemStore()
    },

    statusTitle() {
      if (this.system.isOnline) {
        return 'Backend operativo'
      }

      return this.system.error ? 'Backend sin respuesta' : 'Conectando con el backend'
    },

    statusLabel() {
      if (this.system.isOnline) {
        return 'En línea'
      }

      return this.system.error ? 'Sin conexión' : 'Conectando'
    },

    statusDescription() {
      if (this.system.isOnline) {
        return 'Laravel respondió a través del proxy. La base de datos está conectada y la revisión de registros se mantiene al día.'
      }

      if (this.system.error) {
        return 'Revisa que el servidor Laravel esté activo. El proxy seguirá intentando automáticamente.'
      }

      return 'Estableciendo el primer contacto con Laravel a través de Nitro.'
    },

    statusBadgeClass() {
      if (this.system.isOnline) {
        return 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
      }

      if (this.system.error) {
        return 'border-red-400/30 bg-red-400/10 text-red-300'
      }

      return 'border-amber-300/30 bg-amber-300/10 text-amber-200'
    },

    statusDotClass() {
      if (this.system.isOnline) {
        return 'bg-emerald-400'
      }

      return this.system.error ? 'bg-red-400' : 'bg-amber-300'
    },

    statusIconBoxClass() {
      if (this.system.isOnline) {
        return 'bg-emerald-500/10 text-emerald-600'
      }

      if (this.system.error) {
        return 'bg-red-500/10 text-red-600'
      }

      return 'bg-amber-500/10 text-amber-600'
    },

    laravelVersionLabel() {
      return this.system.status?.laravel_version
        ? `Laravel ${this.system.status.laravel_version}`
        : 'Laravel 13'
    },

    databaseLabel() {
      return this.system.databaseConnected ? 'Conectada' : 'Sin datos'
    },
  },

  methods: {
    syncNow() {
      return this.system.fetchStatus({ silent: false })
    },

    formatClock(value) {
      return formatClock(value)
    },

    formatDuration(value) {
      return formatDuration(value)
    },

    activityIcon(type) {
      const icons = {
        success: 'ki-check-circle',
        change: 'ki-cloud-change',
        error: 'ki-information-2',
      }

      return icons[type] || 'ki-information-2'
    },

    activityIconClass(type) {
      const classes = {
        success: 'bg-green-500/10 text-green-600',
        change: 'bg-blue-500/10 text-blue-600',
        error: 'bg-red-500/10 text-red-600',
      }

      return classes[type] || 'bg-muted text-muted-foreground'
    },
  },
}
</script>

<template>
  <div id="inicio">
    <div class="kt-container-fluid">
      <div class="flex flex-wrap items-center justify-between gap-5 pb-7.5 lg:items-end">
        <div class="flex flex-col justify-center gap-2">
          <h1 class="text-2xl font-semibold leading-none text-mono">Resumen</h1>
          <p class="text-sm font-normal text-secondary-foreground">
            Estado del backend, arquitectura del panel y actividad de la sesión.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <a
            href="/backend/health/getHealth"
            target="_blank"
            rel="noreferrer"
            class="kt-btn kt-btn-outline"
          >
            <i class="ki-filled ki-code text-base" />
            Ver JSON
            <i class="ki-filled ki-arrow-up-right text-xs" />
          </a>

          <button
            type="button"
            class="kt-btn kt-btn-primary"
            :disabled="system.isLoading"
            @click="syncNow"
          >
            <i class="ki-filled ki-arrows-circle text-base" :class="{ 'animate-spin': system.isLoading }" />
            {{ system.isLoading ? 'Sincronizando…' : 'Sincronizar ahora' }}
          </button>
        </div>
      </div>
    </div>

    <div class="kt-container-fluid mt-5">
      <div
        v-if="system.error"
        class="mb-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
        role="alert"
      >
        <div class="flex items-start gap-3">
          <i class="ki-filled ki-information-2 mt-0.5 text-lg text-red-500" />
          <div>
            <p class="font-semibold">No hay conexión con el backend.</p>
            <p class="mt-0.5 leading-6 text-red-700">
              {{ system.error }} Inicia Laravel con
              <code class="rounded bg-red-100 px-1.5 py-0.5 font-mono text-[11px]">php artisan serve</code>.
            </p>
          </div>
        </div>

        <button
          type="button"
          class="kt-btn kt-btn-outline kt-btn-sm shrink-0"
          @click="syncNow"
        >
          Reintentar
        </button>
      </div>

      <div class="grid min-w-0 gap-5 lg:gap-7.5">
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div class="kt-card min-w-0">
            <div class="kt-card-content flex items-start justify-between gap-4 p-5 lg:p-6">
              <div class="flex min-w-0 flex-col gap-1.5">
                <span class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Estado del backend</span>
                <span class="text-2xl font-semibold text-mono">{{ statusLabel }}</span>
                <span class="text-xs text-secondary-foreground">{{ laravelVersionLabel }}</span>
              </div>
              <span class="flex size-10 shrink-0 items-center justify-center rounded-lg" :class="statusIconBoxClass">
                <i class="ki-filled ki-pulse text-xl" />
              </span>
            </div>
          </div>

          <div class="kt-card min-w-0">
            <div class="kt-card-content flex items-start justify-between gap-4 p-5 lg:p-6">
              <div class="flex min-w-0 flex-col gap-1.5">
                <span class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Latencia</span>
                <span class="font-mono text-2xl font-semibold text-mono">{{ formatDuration(system.latencyMs) }}</span>
                <span class="text-xs text-secondary-foreground">Respuesta vía proxy Nitro</span>
              </div>
              <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
                <i class="ki-filled ki-time text-xl" />
              </span>
            </div>
          </div>

          <div class="kt-card min-w-0">
            <div class="kt-card-content flex items-start justify-between gap-4 p-5 lg:p-6">
              <div class="flex min-w-0 flex-col gap-1.5">
                <span class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Revisión de datos</span>
                <span class="font-mono text-2xl font-semibold text-mono">{{ system.shortRevision }}</span>
                <span class="text-xs text-secondary-foreground">Cambia al modificar registros</span>
              </div>
              <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600">
                <i class="ki-filled ki-cloud-change text-xl" />
              </span>
            </div>
          </div>

          <div class="kt-card min-w-0">
            <div class="kt-card-content flex items-start justify-between gap-4 p-5 lg:p-6">
              <div class="flex min-w-0 flex-col gap-1.5">
                <span class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Base de datos</span>
                <span class="text-2xl font-semibold text-mono">{{ databaseLabel }}</span>
                <span class="text-xs text-secondary-foreground">MySQL · base erp_admin</span>
              </div>
              <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                <i class="ki-filled ki-check-circle text-xl" />
              </span>
            </div>
          </div>
        </div>

        <div class="grid min-w-0 grid-cols-1 items-start gap-5 lg:gap-7.5 xl:grid-cols-3">
          <div class="grid min-w-0 gap-5 lg:gap-7.5 xl:col-span-2">
            <section id="estado" class="kt-card scroll-mt-24 overflow-hidden">
              <div class="relative overflow-hidden bg-slate-950 p-6 text-white lg:p-8">
                <div class="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-blue-500/30 blur-3xl" />
                <div class="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-cyan-400/10 blur-3xl" />

                <div class="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                  <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">Estado del sistema</p>
                    <h2 class="mt-2 break-words text-2xl font-semibold lg:text-3xl">{{ statusTitle }}</h2>
                    <p class="mt-2 max-w-xl break-words text-sm leading-6 text-slate-300">{{ statusDescription }}</p>
                  </div>

                  <span
                    class="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold"
                    :class="statusBadgeClass"
                  >
                    <span class="relative flex size-2">
                      <span class="absolute inline-flex size-full rounded-full opacity-60" :class="[statusDotClass, { 'animate-ping': system.isOnline }]" />
                      <span class="relative inline-flex size-2 rounded-full" :class="statusDotClass" />
                    </span>
                    {{ statusLabel }}
                  </span>
                </div>

                <div class="relative mt-8 flex flex-col gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                  <span class="flex items-center gap-2">
                    <i class="ki-filled ki-arrows-circle text-base text-blue-300" />
                    El proxy consulta el backend cada 5 segundos.
                  </span>

                  <span v-if="system.recordsChangedAt" class="inline-flex items-center gap-2 font-semibold text-emerald-300">
                    <span class="size-1.5 rounded-full bg-emerald-400" />
                    Cambios detectados · {{ formatClock(system.recordsChangedAt) }}
                  </span>

                  <span v-else class="text-slate-400">Sin cambios desde la última revisión.</span>
                </div>
              </div>
            </section>

            <section class="kt-card min-w-0">
              <div class="kt-card-header">
                <h3 class="kt-card-title">Base técnica preparada</h3>
                <span class="kt-badge kt-badge-outline kt-badge-success kt-badge-sm">Todo listo</span>
              </div>

              <div class="kt-card-content grid grid-cols-1 gap-x-6 p-5 pt-0 sm:grid-cols-2 lg:p-7.5 lg:pt-0">
                <div
                  v-for="item in stack"
                  :key="item.name"
                  class="flex items-start gap-3 border-b border-border py-3 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
                >
                  <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <i class="ki-filled text-lg" :class="item.icon" />
                  </span>

                  <div class="min-w-0">
                    <p class="text-sm font-semibold text-mono">{{ item.name }}</p>
                    <p class="mt-0.5 text-xs leading-5 text-secondary-foreground">{{ item.detail }}</p>
                  </div>
                </div>
              </div>
            </section>

            <section id="actividad" class="kt-card scroll-mt-24">
              <div class="kt-card-header">
                <div>
                  <h3 class="kt-card-title">Actividad en vivo</h3>
                  <p class="mt-1 text-xs text-secondary-foreground">Conexión, cortes y cambios detectados en los registros.</p>
                </div>
                <span class="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <i class="ki-filled ki-pulse text-lg" />
                </span>
              </div>

              <div class="kt-card-content p-5 pt-0 lg:p-7.5 lg:pt-0">
                <div
                  v-if="!system.activity.length"
                  class="flex items-center gap-3 rounded-lg border border-dashed border-border px-4 py-6 text-sm text-secondary-foreground"
                >
                  <i class="ki-filled ki-time text-lg" />
                  Sin eventos todavía.
                </div>

                <ol v-else class="flex flex-col">
                  <li v-for="item in system.activity" :key="item.id" class="flex gap-3">
                    <span class="flex size-8 shrink-0 items-center justify-center rounded-full" :class="activityIconClass(item.type)">
                      <i class="ki-filled text-sm" :class="activityIcon(item.type)" />
                    </span>

                    <div class="min-w-0 flex-1 border-b border-border pb-4 pt-0.5">
                      <p class="text-sm font-medium text-mono">{{ item.message }}</p>
                      <p class="mt-0.5 font-mono text-[11px] text-muted-foreground">{{ formatClock(item.at) }}</p>
                    </div>
                  </li>
                </ol>
              </div>
            </section>
          </div>

          <aside class="grid min-w-0 gap-5 lg:gap-7.5">
            <section id="arquitectura" class="kt-card min-w-0 scroll-mt-24">
              <div class="kt-card-header">
                <h3 class="kt-card-title">Arquitectura</h3>
                <span class="kt-badge kt-badge-outline kt-badge-sm">Proxy BFF</span>
              </div>

              <div class="kt-card-content p-5 pt-0 lg:p-7.5 lg:pt-0">
                <h4 class="text-base font-semibold text-mono">Un puente, cero URLs expuestas</h4>
                <p class="mt-1 text-sm leading-6 text-secondary-foreground">
                  El navegador solo conoce rutas relativas del mismo origen.
                </p>

                <div class="mt-6">
                  <div class="flex items-start gap-3">
                    <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <i class="ki-filled ki-technology-4 text-lg" />
                    </span>
                    <div class="min-w-0 break-words pt-0.5">
                      <p class="text-sm font-semibold text-mono">Navegador · Vue SPA</p>
                      <p class="mt-0.5 text-xs leading-5 text-secondary-foreground">
                        Llama a <code class="rounded bg-muted px-1 py-0.5 font-mono text-[10px] text-mono">/backend/*</code>
                      </p>
                    </div>
                  </div>

                  <div class="ms-5 h-7 border-s border-dashed border-border" />

                  <div class="flex items-start gap-3">
                    <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                      <i class="ki-filled ki-shield-tick text-lg" />
                    </span>
                    <div class="min-w-0 break-words pt-0.5">
                      <p class="text-sm font-semibold text-mono">Nitro · Proxy BFF</p>
                      <p class="mt-0.5 text-xs leading-5 text-secondary-foreground">Reenvía la petición del lado del servidor.</p>
                    </div>
                  </div>

                  <div class="ms-5 h-7 border-s border-dashed border-border" />

                  <div class="flex items-start gap-3">
                    <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
                      <i class="ki-filled ki-code text-lg" />
                    </span>
                    <div class="min-w-0 break-words pt-0.5">
                      <p class="text-sm font-semibold text-mono">Laravel · API</p>
                      <p class="mt-0.5 text-xs leading-5 text-secondary-foreground">
                        URL privada definida en
                        <code class="break-all rounded bg-muted px-1 py-0.5 font-mono text-[10px] text-mono">NUXT_BACKEND_URL</code>
                      </p>
                    </div>
                  </div>
                </div>

                <div class="mt-6 flex items-start gap-2.5 rounded-lg border border-border bg-muted/50 px-4 py-3 text-xs leading-5 text-secondary-foreground">
                  <i class="ki-filled ki-shield-tick mt-0.5 text-base text-emerald-600" />
                  <p>La dirección real del backend nunca se envía al cliente.</p>
                </div>
              </div>
            </section>

            <section class="kt-card min-w-0 bg-muted/30">
              <div class="kt-card-content p-6 lg:p-7.5">
                <span class="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <i class="ki-filled ki-arrows-circle text-lg" />
                </span>
                <h4 class="mt-4 text-base font-semibold text-mono">Prueba el recargo automático</h4>
                <p class="mt-2 text-sm leading-6 text-secondary-foreground">
                  Crea un usuario en la base de datos y observa cómo cambia la revisión en la siguiente sincronización.
                </p>

                <ol class="mt-5 flex flex-col gap-4">
                  <li class="flex gap-3">
                    <span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">1</span>
                    <div class="min-w-0 flex-1">
                      <p class="text-sm font-semibold text-mono">Crea un registro</p>
                      <pre class="app-code mt-2">php artisan tinker
App\Models\User::factory()->create();</pre>
                    </div>
                  </li>

                  <li class="flex gap-3">
                    <span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">2</span>
                    <p class="pt-0.5 text-sm leading-6 text-secondary-foreground">
                      Espera hasta 5 segundos: el estado y la actividad mostrarán el cambio sin recargar la página.
                    </p>
                  </li>
                </ol>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  </div>
</template>
