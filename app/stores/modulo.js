import { defineStore } from 'pinia'
import { useApi } from '~/composables/useApi'

export const useModuloStore = defineStore('modulo', {
  state: () => ({
    modulos: [],
    error: null,
    isLoading: false,
    isRequesting: false,
  }),

  actions: {
    async fetchModulos({ silent = false } = {}) {
      if (this.isRequesting) {
        return
      }

      this.isRequesting = true

      if (!silent) {
        this.isLoading = true
      }

      try {
        const response = await useApi().get('/modulos/getModulos')
        this.modulos = Array.isArray(response.data) ? response.data : []
        this.error = null
      } catch (error) {
        this.error = error?.data?.message || 'No se pudieron cargar los módulos.'
      } finally {
        this.isRequesting = false
        this.isLoading = false
      }
    },
  },
})
