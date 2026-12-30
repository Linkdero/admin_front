<script>
import { useAuthStore } from '~/stores/auth'

export default {
  name: 'LoginPage',

  data() {
    return {
      credenciales: {
        usuario_email: '',
        usuario_password: '',
      },
      errorMessage: '',
    }
  },

  computed: {
    auth() {
      return useAuthStore()
    },
  },

  methods: {
    async setLogin() {
      this.errorMessage = ''

      if (!this.credenciales.usuario_email || !this.credenciales.usuario_password) {
        this.errorMessage = 'Ingresa tu correo y contraseña.'
        return
      }

      try {
        await this.auth.setLogin(this.credenciales)
        await this.$router.push('/')
      } catch (error) {
        this.errorMessage = error?.data?.data?.errors?.usuario_email?.[0]
          || error?.data?.message
          || 'No se pudo iniciar sesión.'
      }
    },
  },
}
</script>

<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-10">
    <div class="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-primary/15 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-32 -right-24 size-96 rounded-full bg-primary/10 blur-3xl" />

    <div class="relative w-full max-w-[420px]">
      <div class="mb-7 flex flex-col items-center text-center">
        <span class="flex size-12 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/20">
          <i class="ki-filled ki-element-11 text-2xl" />
        </span>
        <h1 class="mt-4 text-xl font-semibold text-mono">admin_front</h1>
        <p class="mt-1 text-sm text-secondary-foreground">Ingresa al panel administrativo del ERP</p>
      </div>

      <div class="kt-card">
        <div class="kt-card-content p-6 sm:p-8">
          <form class="flex flex-col gap-5" @submit.prevent="setLogin">
            <div class="flex flex-col gap-2">
              <label for="usuario_email" class="text-sm font-medium text-mono">Correo electrónico</label>
              <input
                id="usuario_email"
                v-model="credenciales.usuario_email"
                type="email"
                autocomplete="username"
                class="kt-input"
                placeholder="correo@ejemplo.com"
                required
              >
            </div>

            <div class="flex flex-col gap-2">
              <label for="usuario_password" class="text-sm font-medium text-mono">Contraseña</label>
              <input
                id="usuario_password"
                v-model="credenciales.usuario_password"
                type="password"
                autocomplete="current-password"
                class="kt-input"
                placeholder="••••••••"
                required
              >
            </div>

            <div
              v-if="errorMessage"
              class="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-red-700"
              role="alert"
            >
              <i class="ki-filled ki-information-2 mt-0.5 text-base" />
              <span>{{ errorMessage }}</span>
            </div>

            <button
              type="submit"
              class="kt-btn kt-btn-primary w-full justify-center"
              :disabled="auth.isLoading"
            >
              <i v-if="auth.isLoading" class="ki-filled ki-arrows-circle animate-spin text-base" />
              {{ auth.isLoading ? 'Ingresando…' : 'Iniciar sesión' }}
            </button>
          </form>

          <div class="mt-6 rounded-lg border border-border bg-muted/40 px-3.5 py-3 text-xs leading-5 text-secondary-foreground">
            <p class="font-medium text-mono">Acceso de prueba</p>
            <p class="mt-1 font-mono">test@example.com / password</p>
          </div>
        </div>
      </div>

      <p class="mt-6 text-center text-xs text-muted-foreground">Laravel 13 · Nuxt 4 · Metronic 9.6</p>
    </div>
  </div>
</template>
