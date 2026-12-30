<script>
import { useSystemStore } from '~/stores/system'

export default {
  name: 'AppSidebar',

  props: {
    isOpen: {
      type: Boolean,
      default: false,
    },
    isCollapsed: {
      type: Boolean,
      default: false,
    },
  },

  emits: ['close', 'toggle-collapse'],

  data() {
    return {
      modules: [
        { label: 'Usuarios', icon: 'ki-users' },
        { label: 'Configuración', icon: 'ki-setting-2' },
      ],
    }
  },

  computed: {
    system() {
      return useSystemStore()
    },
  },
}
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-40 bg-black/50 lg:hidden"
    aria-hidden="true"
    @click="$emit('close')"
  />

  <aside
    id="sidebar"
    class="kt-sidebar fixed bottom-0 start-0 top-0 z-50 flex shrink-0 flex-col items-stretch border-e border-e-border bg-background transition-transform duration-300 lg:z-40 lg:translate-x-0"
    :class="isOpen ? 'translate-x-0' : '-translate-x-full'"
    aria-label="Navegación principal"
  >
    <div id="sidebar_header" class="kt-sidebar-header relative flex shrink-0 items-center justify-between px-3 lg:px-6">
      <a href="/" class="kt-sidebar-logo min-w-0" @click="$emit('close')">
        <span class="default-logo flex items-center gap-2.5">
          <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
            <i class="ki-filled ki-element-11 text-lg" />
          </span>
          <span class="flex flex-col leading-none">
            <span class="text-base font-semibold tracking-tight text-mono">admin_front</span>
            <span class="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Panel ERP</span>
          </span>
        </span>

        <span class="small-logo hidden size-9 items-center justify-center rounded-lg bg-primary text-white">
          <i class="ki-filled ki-element-11 text-lg" />
        </span>
      </a>

      <button
        type="button"
        class="kt-btn kt-btn-outline kt-btn-icon absolute start-full top-2/4 z-40 hidden size-[30px] -translate-x-2/4 -translate-y-2/4 lg:inline-flex"
        aria-label="Colapsar menú lateral"
        @click="$emit('toggle-collapse')"
      >
        <i class="ki-filled ki-black-left-line transition-transform duration-300" :class="{ 'rotate-180': isCollapsed }" />
      </button>

      <button
        type="button"
        class="kt-btn kt-btn-icon kt-btn-ghost lg:hidden"
        aria-label="Cerrar menú"
        @click="$emit('close')"
      >
        <i class="ki-filled ki-x text-lg" />
      </button>
    </div>

    <div id="sidebar_content" class="kt-sidebar-content flex shrink-0 grow py-5 pe-2">
      <div class="app-scrollbar flex shrink-0 grow overflow-y-auto pe-1 ps-2 lg:ps-5 lg:pe-3">
        <nav id="sidebar_menu" class="kt-menu flex grow flex-col gap-1" aria-label="Menú principal">
          <div class="kt-menu-item pb-px pt-2.25">
            <span class="kt-menu-heading px-[10px] text-xs font-medium uppercase text-muted-foreground">Panel</span>
          </div>

          <div class="kt-menu-item active">
            <a
              href="/"
              class="kt-menu-link grow items-center gap-[14px] rounded-lg border border-transparent px-[10px] py-[8px] hover:bg-accent/60"
              @click="$emit('close')"
            >
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i class="ki-filled ki-home text-lg" />
              </span>
              <span class="kt-menu-title text-2sm font-medium text-foreground">Resumen</span>
            </a>
          </div>

          <div class="kt-menu-item">
            <a
              href="#estado"
              class="kt-menu-link grow items-center gap-[14px] rounded-lg border border-transparent px-[10px] py-[8px] text-foreground hover:bg-accent/60 hover:text-primary"
              @click="$emit('close')"
            >
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i class="ki-filled ki-pulse text-lg" />
              </span>
              <span class="kt-menu-title text-2sm font-normal">Estado del sistema</span>
            </a>
          </div>

          <div class="kt-menu-item">
            <a
              href="#actividad"
              class="kt-menu-link grow items-center gap-[14px] rounded-lg border border-transparent px-[10px] py-[8px] text-foreground hover:bg-accent/60 hover:text-primary"
              @click="$emit('close')"
            >
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i class="ki-filled ki-time text-lg" />
              </span>
              <span class="kt-menu-title text-2sm font-normal">Actividad</span>
            </a>
          </div>

          <div class="kt-menu-item pb-px pt-2.25">
            <span class="kt-menu-heading px-[10px] text-xs font-medium uppercase text-muted-foreground">Módulos</span>
          </div>

          <div v-for="module in modules" :key="module.label" class="kt-menu-item">
            <div class="kt-menu-link cursor-not-allowed grow items-center gap-[14px] border border-transparent px-[10px] py-[8px] opacity-60" aria-disabled="true">
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i class="ki-filled text-lg" :class="module.icon" />
              </span>
              <span class="kt-menu-title text-2sm font-normal">{{ module.label }}</span>
              <span class="kt-menu-badge">
                <span class="kt-badge kt-badge-sm">Pronto</span>
              </span>
            </div>
          </div>

          <div class="kt-menu-item pb-px pt-2.25">
            <span class="kt-menu-heading px-[10px] text-xs font-medium uppercase text-muted-foreground">Recursos</span>
          </div>

          <div class="kt-menu-item">
            <a
              href="/backend/health/getHealth"
              target="_blank"
              rel="noreferrer"
              class="kt-menu-link grow items-center gap-[14px] rounded-lg border border-transparent px-[10px] py-[8px] text-foreground hover:bg-accent/60 hover:text-primary"
              @click="$emit('close')"
            >
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i class="ki-filled ki-code text-lg" />
              </span>
              <span class="kt-menu-title text-2sm font-normal">Estado de la API</span>
            </a>
          </div>
        </nav>
      </div>
    </div>

    <div class="mx-3 mb-3 rounded-xl border border-border bg-muted/40 p-4">
      <div class="flex items-center gap-2.5">
        <span class="relative flex size-2">
          <span
            class="absolute inline-flex size-full rounded-full opacity-70"
            :class="system.isOnline ? 'animate-ping bg-green-500' : system.error ? 'bg-red-500' : 'animate-pulse bg-amber-400'"
          />
          <span
            class="relative inline-flex size-2 rounded-full"
            :class="system.isOnline ? 'bg-green-500' : system.error ? 'bg-red-500' : 'bg-amber-400'"
          />
        </span>
        <p class="text-xs font-semibold text-mono">
          {{ system.isOnline ? 'Backend en línea' : system.error ? 'Backend sin conexión' : 'Conectando…' }}
        </p>
      </div>

      <p class="mt-2 text-xs leading-5 text-secondary-foreground">
        Sincronización automática cada 5 segundos.
      </p>

      <div class="mt-3 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
        <span>revisión</span>
        <span class="text-mono">{{ system.shortRevision }}</span>
      </div>
    </div>
  </aside>
</template>
