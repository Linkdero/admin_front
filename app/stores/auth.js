import { defineStore } from 'pinia'
import { useApi } from '~/composables/useApi'

const TOKEN_KEY = 'admin_token'
const USER_KEY = 'admin_usuario'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null,
    usuario: null,
    isLoading: false,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token),
    rolNombre: (state) => state.usuario?.rol?.rol_nombre || '',
    nombreUsuario: (state) => state.usuario?.usuario_nombre || 'Administrador',
    inicialesUsuario: (state) => {
      const nombre = state.usuario?.usuario_nombre || 'Administrador'

      return nombre
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte.charAt(0).toUpperCase())
        .join('')
    },
  },

  actions: {
    setSesion({ token, usuario }) {
      this.token = token
      this.usuario = usuario

      if (import.meta.client) {
        window.localStorage.setItem(TOKEN_KEY, token)
        window.localStorage.setItem(USER_KEY, JSON.stringify(usuario))
      }
    },

    getSesionLocal() {
      if (!import.meta.client) {
        return
      }

      this.token = this.token || window.localStorage.getItem(TOKEN_KEY)

      if (!this.usuario) {
        try {
          const usuarioGuardado = window.localStorage.getItem(USER_KEY)
          this.usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null
        } catch (error) {
          this.usuario = null
        }
      }
    },

    async setLogin(credenciales) {
      this.isLoading = true

      try {
        const response = await useApi().post('/auth/setLogin', credenciales)
        this.setSesion({
          token: response.data.token,
          usuario: response.data.usuario,
        })

        return response.data
      } finally {
        this.isLoading = false
      }
    },

    async getSesion() {
      if (!this.token) {
        return null
      }

      try {
        const response = await useApi().get('/auth/getSesion')
        this.usuario = response.data

        if (import.meta.client) {
          window.localStorage.setItem(USER_KEY, JSON.stringify(this.usuario))
        }

        return this.usuario
      } catch (error) {
        this.clearSesion()
        throw error
      }
    },

    async setLogout() {
      try {
        if (this.token) {
          await useApi().post('/auth/setLogout')
        }
      } catch (error) {
        // La sesión local se limpia aunque el token ya haya expirado.
      } finally {
        this.clearSesion()
      }
    },

    clearSesion() {
      this.token = null
      this.usuario = null

      if (import.meta.client) {
        window.localStorage.removeItem(TOKEN_KEY)
        window.localStorage.removeItem(USER_KEY)
      }
    },
  },
})
