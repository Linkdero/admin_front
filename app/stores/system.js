import { defineStore } from 'pinia'
import { useApi } from '~/composables/useApi'

export const useSystemStore = defineStore('system', {
  state: () => ({
    status: null,
    error: null,
    isLoading: false,
    isRequesting: false,
    pendingRefresh: false,
    lastUpdatedAt: null,
    latencyMs: null,
    recordsRevision: null,
    recordsChangedAt: null,
    activity: [],
  }),

  getters: {
    isOnline: (state) => state.status?.status === 'ok' && !state.error,
    databaseConnected: (state) => state.status?.database === 'connected',
    shortRevision: (state) => (state.recordsRevision ? state.recordsRevision.slice(0, 8) : '—'),
  },

  actions: {
    async fetchStatus({ silent = false } = {}) {
      if (this.isRequesting) {
        this.pendingRefresh = true
        return
      }

      this.isRequesting = true

      if (!silent) {
        this.isLoading = true
      }

      const api = useApi()
      const startedAt = performance.now()

      try {
        const response = await api.get('/health/getHealth')
        const payload = response.data
        const previousError = this.error
        const previousRevision = this.recordsRevision
        const receivedAt = new Date().toISOString()

        this.status = payload
        this.error = null
        this.lastUpdatedAt = receivedAt
        this.latencyMs = Math.round(performance.now() - startedAt)
        this.recordsRevision = payload.records_revision

        if (previousError) {
          this.pushActivity('success', 'Conexión restablecida con el backend.')
        } else if (!previousRevision) {
          this.pushActivity('success', 'Conexión establecida con el backend.')
        }

        if (previousRevision && payload.records_revision && payload.records_revision !== previousRevision) {
          this.recordsChangedAt = receivedAt
          this.pushActivity('change', 'Cambios detectados en los registros.')
        }
      } catch (error) {
        const message = error?.data?.message || error?.statusMessage || 'No se pudo conectar con el backend.'

        if (this.error !== message) {
          this.pushActivity('error', message)
        }

        this.error = message
        this.status = null
        this.latencyMs = null
      } finally {
        this.isRequesting = false
        this.isLoading = false

        if (this.pendingRefresh) {
          this.pendingRefresh = false
          this.fetchStatus({ silent: true })
        }
      }
    },

    pushActivity(type, message) {
      this.activity.unshift({
        id: `${Date.now()}-${this.activity.length}`,
        type,
        message,
        at: new Date().toISOString(),
      })

      this.activity = this.activity.slice(0, 8)
    },
  },
})
