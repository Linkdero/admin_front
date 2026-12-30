<script>
import { useSystemStore } from '~/stores/system'
import { useAuthStore } from '~/stores/auth'
import { useModuloStore } from '~/stores/modulo'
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

    auth() {
      return useAuthStore()
    },

    moduloStore() {
      return useModuloStore()
    },

    currentTitle() {
      if (this.$route.path === '/') {
        return 'Resumen'
      }

      const submodulos = this.moduloStore.modulos.flatMap((modulo) => modulo.sub_modulos || [])
      const actual = submodulos.find((submodulo) => submodulo.sub_modulo_ruta === this.$route.path)

      if (actual) {
        return actual.sub_modulo_nombre
      }

      return 'Panel'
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

  methods: {
    async setLogout() {
      await this.auth.setLogout()
      await this.$router.push('/auth/Login')
    },
  },
}
</script>

<template>
  <header id="header" class="kt-header fixed start-0 end-0 top-0 z-10 flex shrink-0 items-stretch border-b border-border bg-background">
    <div id="headerContainer" class="kt-container-fluid flex items-stretch justify-between gap-3 lg:gap-4">
      <div class="flex min-w-0 items-center gap-2">
        <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white lg:hidden">
          <i class="ki-filled ki-element-11 text-base" />
        </span>

        <button
          type="button"
          class="kt-btn kt-btn-icon kt-btn-ghost lg:hidden"
          aria-label="Abrir menú de navegación"
          @click="$emit('toggle-sidebar')"
        >
          <i class="ki-filled ki-menu text-lg" />
        </button>

        <nav class="hidden min-w-0 items-center gap-2 sm:flex" aria-label="Migas de pan">
          <span class="text-sm font-medium text-muted-foreground">Administración</span>
          <i class="ki-filled ki-right text-xs text-muted-foreground" />
          <span class="text-sm font-medium text-mono">{{ currentTitle }}</span>
        </nav>
      </div>

      <div class="flex items-center gap-1.5 sm:gap-2.5">
        <span
          class="kt-badge kt-badge-outline inline-flex shrink-0 items-center gap-1.5"
          :class="statusBadgeClass"
          :title="`${statusLabel} · ${lastSyncLabel}`"
        >
          <span class="size-1.5 rounded-full bg-current" />
          <span class="hidden sm:inline">{{ statusLabel }}</span>
          <span class="hidden font-mono font-normal opacity-70 md:inline">· {{ lastSyncLabel }}</span>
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

        <div
          data-kt-dropdown="true"
          data-kt-dropdown-offset="10px, 10px"
          data-kt-dropdown-placement="bottom-end"
        >
          <button
            type="button"
            class="kt-btn kt-btn-ghost h-auto gap-2.5 rounded-full px-2"
            data-kt-dropdown-toggle="true"
          >
            <span class="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {{ auth.inicialesUsuario }}
            </span>
            <span class="hidden text-left leading-tight md:block">
              <span class="block text-xs font-semibold text-mono">{{ auth.nombreUsuario }}</span>
              <span class="block text-[11px] capitalize text-muted-foreground">{{ auth.rolNombre || 'Sin rol' }}</span>
            </span>
            <i class="ki-filled ki-arrow-down hidden text-xs text-muted-foreground md:inline-flex" />
          </button>

          <div class="kt-dropdown-menu w-64 p-2" data-kt-dropdown-menu="true">
            <div class="flex flex-col gap-0.5 rounded-lg bg-muted/50 px-3 py-2.5">
              <span class="text-sm font-semibold text-mono">{{ auth.nombreUsuario }}</span>
              <span class="text-xs text-muted-foreground">{{ auth.usuario?.usuario_email }}</span>
              <span class="mt-1 w-fit rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                {{ auth.rolNombre || 'Sin rol' }}
              </span>
            </div>

            <div class="my-2 border-t border-border" />

            <button
              type="button"
              class="kt-btn kt-btn-ghost w-full justify-start"
              @click="setLogout"
            >
              <i class="ki-filled ki-black-left-line rotate-180 text-base" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
