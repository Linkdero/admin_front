<script>
import livePolling from '~/mixins/livePolling'
import { useApi } from '~/composables/useApi'

export default {
  name: 'BlogAutoresPage',

  mixins: [livePolling],

  data() {
    return {
      livePollingInterval: 20000,
      autores: [],
      total: 0,
      buscar: '',
      pageError: '',
      showModal: false,
      guardando: false,
      formError: '',
      form: this.getFormInicial(),
    }
  },

  methods: {
    getFormInicial() {
      return {
        autor_id: null,
        usuario_id: 1,
        autor_nombre: '',
        autor_biografia: '',
        autor_activo: true,
      }
    },

    refreshData() {
      return this.getAutores({ silent: true })
    },

    async getAutores() {
      const params = new URLSearchParams()

      if (this.buscar) {
        params.set('buscar', this.buscar)
      }

      try {
        const response = await useApi().get(`/blog/autores/getAutores?${params.toString()}`)
        this.autores = response.data.data || []
        this.total = response.data.total || 0
        this.pageError = ''
      } catch (error) {
        this.pageError = this.getErrorMessage(error)
      }
    },

    abrirNuevo() {
      this.form = this.getFormInicial()
      this.formError = ''
      this.showModal = true
    },

    abrirEditar(autor) {
      this.form = {
        autor_id: autor.autor_id,
        usuario_id: autor.usuario_id,
        autor_nombre: autor.autor_nombre,
        autor_biografia: autor.autor_biografia || '',
        autor_activo: Boolean(autor.autor_activo),
      }
      this.formError = ''
      this.showModal = true
    },

    async guardar() {
      this.formError = ''

      if (!this.form.autor_nombre || !this.form.usuario_id) {
        this.formError = 'El usuario administrador y el nombre son obligatorios.'
        return
      }

      this.guardando = true

      try {
        const api = useApi()

        if (this.form.autor_id) {
          await api.put('/blog/autores/setAutor', this.form)
        } else {
          const { autor_id: _autorId, ...payload } = this.form
          await api.post('/blog/autores/setAutor', payload)
        }

        this.showModal = false
        await this.getAutores()
      } catch (error) {
        this.formError = this.getErrorMessage(error)
      } finally {
        this.guardando = false
      }
    },

    async eliminar(autor) {
      if (!window.confirm(`¿Eliminar el perfil de autor "${autor.autor_nombre}"?`)) {
        return
      }

      try {
        await useApi().request('/blog/autores/setEliminarAutor', {
          method: 'DELETE',
          body: { autor_id: autor.autor_id },
        })
        await this.getAutores()
      } catch (error) {
        this.pageError = this.getErrorMessage(error)
      }
    },

    getErrorMessage(error) {
      const errors = error?.data?.data?.errors
      if (errors) {
        const first = Object.values(errors)[0]
        return Array.isArray(first) ? first[0] : 'Datos inválidos.'
      }

      return error?.data?.message || 'Ocurrió un error inesperado.'
    },
  },
}
</script>

<template>
  <div class="kt-container-fluid">
    <div class="flex flex-wrap items-center justify-between gap-4 pb-7.5">
      <div>
        <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Blog</p>
        <h1 class="mt-1 text-2xl font-semibold text-mono">Autores</h1>
        <p class="mt-1 text-sm text-secondary-foreground">Perfiles de autor vinculados a usuarios del panel administrativo.</p>
      </div>

      <button type="button" class="kt-btn kt-btn-primary" @click="abrirNuevo">
        <i class="ki-filled ki-plus text-base" />
        Nuevo autor
      </button>
    </div>

    <div v-if="pageError" class="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
      <i class="ki-filled ki-information-2 mt-0.5 text-base" />
      <span>{{ pageError }}</span>
    </div>

    <div class="kt-card mb-5 min-w-0">
      <div class="kt-card-content flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
        <input v-model="buscar" class="kt-input sm:max-w-xs" placeholder="Buscar autor por nombre" @keyup.enter="getAutores">
        <button type="button" class="kt-btn kt-btn-outline" @click="getAutores">
          <i class="ki-filled ki-search-list text-base" />
          Buscar
        </button>
        <span class="text-xs text-muted-foreground sm:ms-auto">{{ total }} {{ total === 1 ? 'autor' : 'autores' }}</span>
      </div>
    </div>

    <div class="kt-card min-w-0 overflow-hidden">
      <div class="app-scrollbar min-w-0 overflow-x-auto">
        <table class="kt-table min-w-[760px] w-full text-left text-sm">
          <thead class="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th class="px-5 py-3 font-medium">Autor</th>
              <th class="px-5 py-3 font-medium">Perfil</th>
              <th class="px-5 py-3 font-medium">Usuario admin</th>
              <th class="px-5 py-3 font-medium">Estado</th>
              <th class="px-5 py-3 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="autor in autores" :key="autor.autor_id" class="border-b border-border last:border-b-0">
              <td class="px-5 py-4">
                <p class="max-w-[240px] truncate font-semibold text-mono" :title="autor.autor_nombre">{{ autor.autor_nombre }}</p>
                <p class="mt-0.5 max-w-[240px] truncate text-xs text-muted-foreground" :title="autor.autor_biografia || 'Sin biografía'">{{ autor.autor_biografia || 'Sin biografía' }}</p>
              </td>
              <td class="px-5 py-4 font-mono text-xs text-muted-foreground">
                <span class="block max-w-[240px] truncate" :title="`/perfil/${autor.autor_slug}`">/perfil/{{ autor.autor_slug }}</span>
              </td>
              <td class="whitespace-nowrap px-5 py-4 text-secondary-foreground">
                <span class="font-mono text-xs">#{{ autor.usuario_id }}</span>
                <span v-if="autor.usuario" class="ms-1">{{ autor.usuario.usuario_nombre }}</span>
              </td>
              <td class="whitespace-nowrap px-5 py-4">
                <span class="kt-badge kt-badge-outline kt-badge-sm" :class="autor.autor_activo ? 'kt-badge-success' : 'kt-badge-destructive'">
                  {{ autor.autor_activo ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
              <td class="whitespace-nowrap px-5 py-4">
                <div class="flex justify-end gap-2">
                  <button type="button" class="kt-btn kt-btn-sm kt-btn-outline whitespace-nowrap" @click="abrirEditar(autor)">
                    <i class="ki-filled ki-notepad text-sm" />
                    Editar
                  </button>
                  <button type="button" class="kt-btn kt-btn-sm kt-btn-outline whitespace-nowrap" @click="eliminar(autor)">
                    <i class="ki-filled ki-trash text-sm" />
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!autores.length">
              <td colspan="5" class="px-5 py-10 text-center text-sm text-muted-foreground">No hay autores para mostrar.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div
      v-if="showModal"
      class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-10"
      role="dialog"
      aria-modal="true"
      :aria-label="form.autor_id ? 'Editar autor' : 'Nuevo autor'"
      @click.self="showModal = false"
    >
      <div class="kt-card w-full max-w-xl">
        <div class="kt-card-header flex items-center justify-between">
          <h2 class="kt-card-title">{{ form.autor_id ? 'Editar autor' : 'Nuevo autor' }}</h2>
          <button type="button" class="kt-btn kt-btn-icon kt-btn-ghost" aria-label="Cerrar" @click="showModal = false">
            <i class="ki-filled ki-x text-lg" />
          </button>
        </div>

        <div class="kt-card-content flex flex-col gap-5 p-5 lg:p-7.5">
          <div class="flex flex-col gap-2">
            <label for="usuario_id" class="text-sm font-medium text-mono">ID del usuario administrador</label>
            <input id="usuario_id" v-model.number="form.usuario_id" type="number" min="1" class="kt-input">
            <span class="text-xs text-muted-foreground">Cada usuario administrativo solo puede tener un perfil de autor.</span>
          </div>

          <div class="flex flex-col gap-2">
            <label for="autor_nombre" class="text-sm font-medium text-mono">Nombre del autor</label>
            <input id="autor_nombre" v-model="form.autor_nombre" class="kt-input" placeholder="Nombre visible en el blog">
          </div>

          <div class="flex flex-col gap-2">
            <label for="autor_biografia" class="text-sm font-medium text-mono">Biografía</label>
            <textarea id="autor_biografia" v-model="form.autor_biografia" class="kt-input min-h-28 py-2" placeholder="Biografía del autor"></textarea>
          </div>

          <label class="inline-flex items-center gap-2 text-sm text-secondary-foreground">
            <input v-model="form.autor_activo" type="checkbox" class="accent-blue-600">
            Perfil activo
          </label>

          <div v-if="formError" class="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700" role="alert">
            <i class="ki-filled ki-information-2 mt-0.5 text-base" />
            <span>{{ formError }}</span>
          </div>

          <div class="flex justify-end gap-2.5">
            <button type="button" class="kt-btn kt-btn-outline" @click="showModal = false">Cancelar</button>
            <button type="button" class="kt-btn kt-btn-primary" :disabled="guardando" @click="guardar">
              <i v-if="guardando" class="ki-filled ki-arrows-circle animate-spin text-base" />
              {{ guardando ? 'Guardando…' : 'Guardar autor' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
