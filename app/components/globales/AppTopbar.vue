<script>
import { useSystemStore } from '~/stores/system'
import { formatClock } from '~/utils/format'

export default {
  name: 'AppTopbar',

  props: {
    isDark: {
      type: Boolean,
      default: false,
    },
  },

  emits: ['toggle-sidebar', 'toggle-theme'],

  computed: {
    system() {
      return useSystemStore()
    },

    statusLabel() {
      if (this.system.isOnline) {
        return 'En vivo'
      }

      return this.system.error ? 'Sin conexión' : 'Conectando'
    },

    statusBadgeClass() {
      if (this.system.isOnline) {
        return 'kt-badge-success'
      }

      return this.system.error ? 'kt-badge-destructive' : 'kt-badge-warning'
    },

    lastSyncLabel() {
      return this.system.lastUpdatedAt ? formatClock(this.system.lastUpdatedAt) : '—'
    },
  },
}
</script>

<template>
  <header id="header" class="kt-header fixed start-0 end-0 top-0 z-10 flex shrink-0 items-stretch border-b border-border bg-background">
    <div id="headerContainer" class="kt-container-fixed flex items-stretch justify-between gap-3 lg:gap-4">
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="kt-btn kt-btn-icon kt-btn-ghost lg:hidden"
          aria-label="Abrir menú de navegación"
          @click="$emit('toggle-sidebar')"
        >
          <i class="ki-filled ki-menu text-lg" />
        </button>

        <nav class="hidden items-center gap-2 sm:flex" aria-label="Migas de pan">
          <span class="text-sm font-medium text-muted-foreground">Administración</span>
          <i class="ki-filled ki-right text-xs text-muted-foreground" />
          <span class="text-sm font-medium text-mono">Resumen</span>
        </nav>
      </div>

      <div class="flex items-center gap-1.5 sm:gap-2.5">
        <span class="kt-badge kt-badge-outline hidden items-center gap-1.5 sm:inline-flex" :class="statusBadgeClass">
          <span class="size-1.5 rounded-full bg-current" />
          {{ statusLabel }}
          <span class="font-mono font-normal opacity-70">· {{ lastSyncLabel }}</span>
        </span>

        <button
          type="button"
          class="kt-btn kt-btn-icon kt-btn-ghost"
          :aria-label="isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
          @click="$emit('toggle-theme')"
        >
          <i class="ki-filled text-lg" :class="isDark ? 'ki-sun' : 'ki-moon'" />
        </button>

        <div class="mx-1 hidden h-6 w-px bg-border sm:block" />

        <div class="flex items-center gap-2.5">
          <div class="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            AD
          </div>
          <div class="hidden leading-tight md:block">
            <p class="text-xs font-semibold text-mono">Administrador</p>
            <p class="text-[11px] text-muted-foreground">Sesión local</p>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
