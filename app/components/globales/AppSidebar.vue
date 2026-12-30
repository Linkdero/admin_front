<script>
import { useSystemStore } from '~/stores/system'
import { useModuloStore } from '~/stores/modulo'
import livePolling from '~/mixins/livePolling'

export default {
  name: 'AppSidebar',

  mixins: [livePolling],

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
      livePollingInterval: 10000,
      openModules: [],
    }
  },

  computed: {
    system() {
      return useSystemStore()
    },

    moduloStore() {
      return useModuloStore()
    },

    modulos() {
      return this.moduloStore.modulos
    },
  },

  watch: {
    '$route.path'() {
      this.abrirModuloActivo()
    },
  },

  methods: {
    async refreshData(options = {}) {
      await this.moduloStore.fetchModulos(options)

      if (!this.modulos.length) {
        return
      }

      if (this.abrirModuloActivo()) {
        return
      }

      if (this.openModules.length) {
        return
      }

      const firstWithSubmodules = this.modulos.find((modulo) => modulo.sub_modulos?.length)

      if (firstWithSubmodules) {
        this.openModules = [firstWithSubmodules.modulo_id]
      }
    },

    abrirModuloActivo() {
      for (const modulo of this.modulos) {
        const tieneRutaActiva = (modulo.sub_modulos || []).some(
          (submodulo) => submodulo.sub_modulo_ruta === this.$route.path,
        )

        if (tieneRutaActiva) {
          if (!this.openModules.includes(modulo.modulo_id)) {
            this.openModules = [...this.openModules, modulo.modulo_id]
          }

          return true
        }
      }

      return false
    },

    isRouteActive(ruta) {
      return Boolean(ruta) && this.$route.path === ruta
    },

    toggleModulo(moduloId) {
      this.openModules = this.openModules.includes(moduloId)
        ? this.openModules.filter((id) => id !== moduloId)
        : [...this.openModules, moduloId]
    },

    isModuloOpen(moduloId) {
      return this.openModules.includes(moduloId)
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
    class="kt-sidebar fixed bottom-0 start-0 top-0 z-50 flex max-w-[85vw] shrink-0 flex-col items-stretch border-e border-e-border bg-background transition-transform duration-300 lg:z-40 lg:max-w-none lg:translate-x-0"
    :class="[isOpen ? 'translate-x-0' : '-translate-x-full', { 'app-sidebar-collapsed': isCollapsed }]"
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
        class="kt-btn kt-btn-outline kt-btn-icon absolute end-1.5 top-2/4 z-40 hidden size-[30px] -translate-y-2/4 lg:inline-flex"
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

    <div id="sidebar_content" class="kt-sidebar-content flex min-h-0 flex-1 py-5 pe-2">
      <div class="app-scrollbar flex min-h-0 grow overflow-y-auto pe-1 ps-2 lg:ps-5 lg:pe-3">
        <nav id="sidebar_menu" class="kt-menu flex grow flex-col gap-1" aria-label="Menú principal">
          <div class="kt-menu-item pb-px pt-2.25">
            <span class="kt-menu-heading px-[10px] text-xs font-medium uppercase text-muted-foreground">Panel</span>
          </div>

          <div class="kt-menu-item" :class="{ active: isRouteActive('/') }">
            <NuxtLink
              to="/"
              title="Resumen"
              class="kt-menu-link grow items-center gap-[14px] rounded-lg border border-transparent px-[10px] py-[8px]"
              :class="isRouteActive('/') ? 'bg-accent/60 text-primary' : 'text-foreground hover:bg-accent/60 hover:text-primary'"
              @click="$emit('close')"
            >
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i class="ki-filled ki-home text-lg" />
              </span>
              <span class="kt-menu-title truncate text-2sm font-medium" :class="isRouteActive('/') ? 'text-primary' : 'text-foreground'">Resumen</span>
            </NuxtLink>
          </div>

          <div class="kt-menu-item">
            <NuxtLink
              to="/#estado"
              title="Estado del sistema"
              class="kt-menu-link grow items-center gap-[14px] rounded-lg border border-transparent px-[10px] py-[8px] text-foreground hover:bg-accent/60 hover:text-primary"
              @click="$emit('close')"
            >
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i class="ki-filled ki-pulse text-lg" />
              </span>
              <span class="kt-menu-title truncate text-2sm font-normal">Estado del sistema</span>
            </NuxtLink>
          </div>

          <div class="kt-menu-item">
            <NuxtLink
              to="/#actividad"
              title="Actividad"
              class="kt-menu-link grow items-center gap-[14px] rounded-lg border border-transparent px-[10px] py-[8px] text-foreground hover:bg-accent/60 hover:text-primary"
              @click="$emit('close')"
            >
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i class="ki-filled ki-time text-lg" />
              </span>
              <span class="kt-menu-title truncate text-2sm font-normal">Actividad</span>
            </NuxtLink>
          </div>

          <div class="kt-menu-item pb-px pt-2.25">
            <span class="kt-menu-heading px-[10px] text-xs font-medium uppercase text-muted-foreground">Módulos</span>
          </div>

          <div v-if="!modulos.length" class="kt-menu-item">
            <div class="kt-menu-link cursor-default items-center gap-[14px] border border-transparent px-[10px] py-[8px] opacity-60">
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i class="ki-filled ki-folder text-lg" />
              </span>
              <span class="kt-menu-title truncate text-2sm font-normal">
                {{ moduloStore.isLoading ? 'Cargando módulos…' : 'Sin módulos' }}
              </span>
            </div>
          </div>

          <div v-for="modulo in modulos" :key="modulo.modulo_id" class="kt-menu-item">
            <template v-if="modulo.sub_modulos && modulo.sub_modulos.length">
              <button
                type="button"
                :title="modulo.modulo_nombre"
                class="kt-menu-link flex w-full grow cursor-pointer items-center gap-[10px] border border-transparent px-[10px] py-[6px] text-start text-foreground hover:text-primary"
                :aria-expanded="isModuloOpen(modulo.modulo_id)"
                @click="toggleModulo(modulo.modulo_id)"
              >
                <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                  <i :class="modulo.modulo_icon" class="text-lg" />
                </span>
                <span class="kt-menu-title min-w-0 flex-1 truncate text-start text-sm font-medium">{{ modulo.modulo_nombre }}</span>
                <span class="kt-menu-arrow ms-1 flex w-[20px] shrink-0 justify-end text-muted-foreground">
                  <i class="ki-filled text-[11px]" :class="isModuloOpen(modulo.modulo_id) ? 'ki-minus' : 'ki-plus'" />
                </span>
              </button>

              <div
                class="kt-menu-accordion relative gap-1 ps-[10px] before:absolute before:bottom-0 before:start-[20px] before:top-0 before:border-s before:border-border"
                :class="{ show: isModuloOpen(modulo.modulo_id) }"
              >
                <div v-for="subModulo in modulo.sub_modulos" :key="subModulo.sub_modulo_id" class="kt-menu-item">
                  <NuxtLink
                    :to="subModulo.sub_modulo_ruta || '/'"
                    :title="subModulo.sub_modulo_nombre"
                    class="kt-menu-link grow items-center gap-[14px] rounded-lg border border-transparent px-[10px] py-[8px]"
                    :class="isRouteActive(subModulo.sub_modulo_ruta) ? 'bg-accent/60 font-semibold text-primary' : 'text-foreground hover:bg-accent/60 hover:text-primary'"
                    @click="$emit('close')"
                  >
                    <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                      <i :class="subModulo.sub_modulo_icon" class="text-base" />
                    </span>
                    <span class="kt-menu-title truncate text-2sm" :class="isRouteActive(subModulo.sub_modulo_ruta) ? 'font-semibold text-primary' : 'font-normal'">{{ subModulo.sub_modulo_nombre }}</span>
                  </NuxtLink>
                </div>
              </div>
            </template>

            <a
              v-else
              href="#"
              class="kt-menu-link grow items-center gap-[14px] rounded-lg border border-transparent px-[10px] py-[8px] text-foreground hover:bg-accent/60 hover:text-primary"
              @click.prevent="$emit('close')"
            >
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i :class="modulo.modulo_icon" class="text-lg" />
              </span>
              <span class="kt-menu-title truncate text-2sm font-normal">{{ modulo.modulo_nombre }}</span>
            </a>
          </div>

          <div class="kt-menu-item pb-px pt-2.25">
            <span class="kt-menu-heading px-[10px] text-xs font-medium uppercase text-muted-foreground">Recursos</span>
          </div>

          <div class="kt-menu-item">
            <a
              href="/backend/health/getHealth"
              target="_blank"
              rel="noreferrer"
              title="Estado de la API"
              class="kt-menu-link grow items-center gap-[14px] rounded-lg border border-transparent px-[10px] py-[8px] text-foreground hover:bg-accent/60 hover:text-primary"
              @click="$emit('close')"
            >
              <span class="kt-menu-icon w-[20px] items-start text-muted-foreground">
                <i class="ki-filled ki-code text-lg" />
              </span>
              <span class="kt-menu-title truncate text-2sm font-normal">Estado de la API</span>
            </a>
          </div>
        </nav>
      </div>
    </div>

    <div class="mx-3 mb-3 min-w-0 rounded-xl border border-border bg-muted/40 p-4">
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
