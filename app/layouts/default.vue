<script>
import AppSidebar from '~/components/globales/AppSidebar.vue'
import AppTopbar from '~/components/globales/AppTopbar.vue'
import { useAuthStore } from '~/stores/auth'
import { useSystemStore } from '~/stores/system'
import livePolling from '~/mixins/livePolling'

export default {
  name: 'DefaultLayout',

  components: {
    AppSidebar,
    AppTopbar,
  },

  mixins: [livePolling],

  data() {
    return {
      livePollingInterval: 5000,
      isSidebarOpen: false,
      isSidebarCollapsed: false,
      isDark: false,
    }
  },

  computed: {
    auth() {
      return useAuthStore()
    },

    system() {
      return useSystemStore()
    },

    isAuthRoute() {
      return this.$route.path.startsWith('/auth/')
    },
  },

  watch: {
    isSidebarOpen(isOpen) {
      document.body.style.overflow = isOpen ? 'hidden' : ''
    },

    isSidebarCollapsed(isCollapsed) {
      document.body.classList.toggle('kt-sidebar-collapse', isCollapsed)
      window.localStorage.setItem('kt-sidebar-collapse', isCollapsed ? '1' : '0')
    },

    '$route.path'() {
      this.isSidebarOpen = false

      if (!this.isAuthRoute) {
        this.$nextTick(() => this.refreshData({ silent: true }))
      }
    },
  },

  async mounted() {
    window.addEventListener('resize', this.handleViewportResize)

    this.isSidebarCollapsed = window.localStorage.getItem('kt-sidebar-collapse') === '1'

    if (this.isSidebarCollapsed) {
      document.body.classList.add('kt-sidebar-collapse')
    }

    this.isDark = window.localStorage.getItem('kt-theme') === 'dark'

    this.applyTheme()

    if (!this.isAuthRoute) {
      this.auth.getSesionLocal()

      try {
        await this.auth.getSesion()
      } catch (error) {
        await this.$router.push('/auth/Login')
      }
    }
  },

  beforeUnmount() {
    window.removeEventListener('resize', this.handleViewportResize)
    document.body.style.overflow = ''
    document.body.classList.remove('kt-sidebar-collapse')
  },

  methods: {
    handleViewportResize() {
      if (window.innerWidth >= 1024 && this.isSidebarOpen) {
        this.isSidebarOpen = false
      }
    },

    refreshData(options = {}) {
      if (this.isAuthRoute) {
        return
      }

      return this.system.fetchStatus(options)
    },

    toggleTheme() {
      this.isDark = !this.isDark
      this.applyTheme()
    },

    applyTheme() {
      const root = document.documentElement

      root.classList.toggle('dark', this.isDark)
      root.classList.toggle('light', !this.isDark)
      root.setAttribute('data-kt-theme-mode', this.isDark ? 'dark' : 'light')
      window.localStorage.setItem('kt-theme', this.isDark ? 'dark' : 'light')
    },
  },
}
</script>

<template>
  <div v-if="isAuthRoute" class="min-h-screen w-full">
    <slot />
  </div>

  <div v-else class="flex w-full min-w-0 grow">
    <AppSidebar
      :is-open="isSidebarOpen"
      :is-collapsed="isSidebarCollapsed"
      @close="isSidebarOpen = false"
      @toggle-collapse="isSidebarCollapsed = !isSidebarCollapsed"
    />

    <div class="kt-wrapper flex w-full min-w-0 grow flex-col">
      <AppTopbar
        :is-dark="isDark"
        @toggle-sidebar="isSidebarOpen = !isSidebarOpen"
        @toggle-theme="toggleTheme"
      />

      <main id="content" class="min-w-0 grow pt-5" role="content">
        <slot />
      </main>

      <footer class="border-t border-border">
        <div class="kt-container-fluid">
          <div class="flex flex-col items-center justify-between gap-2 py-5 text-sm text-secondary-foreground md:flex-row">
            <span>© 2026 admin_front · Panel administrativo</span>
            <span class="font-mono text-xs">Laravel 13 · Nuxt 4 · Metronic 9.6</span>
          </div>
        </div>
      </footer>
    </div>
  </div>
</template>
