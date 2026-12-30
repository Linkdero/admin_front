<script>
import livePolling from '~/mixins/livePolling'
import { useApi } from '~/composables/useApi'

export default {
  name: 'BlogPublicacionesPage',

  mixins: [livePolling],

  data() {
    return {
      livePollingInterval: 15000,
      publicaciones: [],
      meta: { total: 0 },
      categorias: [],
      autores: [],
      filtros: { buscar: '', post_estado: '' },
      pageError: '',
      showModal: false,
      guardando: false,
      formError: '',
      form: this.getFormInicial(),
    }
  },

  mounted() {
    this.getCatalogos()
  },

  methods: {
    getFormInicial() {
      return {
        post_id: null,
        post_titulo: '',
        post_extracto: '',
        post_contenido: '',
        categoria_id: '',
        autor_id: '',
        post_tipo: 'articulo',
        post_estado: 'borrador',
        post_destacado: false,
        post_tiene_spoilers: false,
        post_permite_comentarios: true,
      }
    },

    refreshData() {
      return this.getPublicaciones({ silent: true })
    },

    async getPublicaciones() {
      const params = new URLSearchParams()

      if (this.filtros.buscar) {
        params.set('buscar', this.filtros.buscar)
      }

      if (this.filtros.post_estado) {
        params.set('post_estado', this.filtros.post_estado)
      }

      try {
        const response = await useApi().get(`/blog/publicaciones/getPublicaciones?${params.toString()}`)
        this.publicaciones = response.data.data || []
        this.meta = { total: response.data.total || 0 }
        this.pageError = ''
      } catch (error) {
        this.pageError = this.getErrorMessage(error)
      }
    },

    async getCatalogos() {
      try {
        const api = useApi()
        const [categoriasResponse, autoresResponse] = await Promise.all([
          api.get('/blog/categorias/getCategorias'),
          api.get('/blog/autores/getAutores?per_page=100'),
        ])

        this.categorias = categoriasResponse.data || []
        this.autores = autoresResponse.data?.data || autoresResponse.data || []

        if (!this.form.categoria_id && this.categorias.length) {
          this.form.categoria_id = this.categorias[0].categoria_id
        }

        if (!this.form.autor_id && this.autores.length) {
          this.form.autor_id = this.autores[0].autor_id
        }
      } catch (error) {
        this.pageError = this.getErrorMessage(error)
      }
    },

    abrirNuevo() {
      this.form = this.getFormInicial()

      if (this.categorias.length) {
        this.form.categoria_id = this.categorias[0].categoria_id
      }

      if (this.autores.length) {
        this.form.autor_id = this.autores[0].autor_id
      }

      this.formError = ''
      this.showModal = true
    },

    abrirEditar(post) {
      this.form = {
        post_id: post.post_id,
        post_titulo: post.post_titulo || '',
        post_extracto: post.post_extracto || '',
        post_contenido: post.post_contenido || '',
        categoria_id: post.categoria_id || '',
        autor_id: post.autor_id || '',
        post_tipo: post.post_tipo || 'articulo',
        post_estado: post.post_estado || 'borrador',
        post_destacado: Boolean(post.post_destacado),
        post_tiene_spoilers: Boolean(post.post_tiene_spoilers),
        post_permite_comentarios: Boolean(post.post_permite_comentarios),
      }
      this.formError = ''
      this.showModal = true
    },

    async guardar() {
      this.formError = ''

      if (!this.form.post_titulo || !this.form.categoria_id || !this.form.autor_id) {
        this.formError = 'Título, categoría y autor son obligatorios.'
        return
      }

      this.guardando = true

      try {
        const api = useApi()
        const esEdicion = Boolean(this.form.post_id)

        if (esEdicion) {
          await api.put('/blog/publicaciones/setPublicacion', this.form)
        } else {
          const { post_id: _postId, ...payload } = this.form
          await api.post('/blog/publicaciones/setPublicacion', payload)
        }

        this.showModal = false
        await this.getPublicaciones()
      } catch (error) {
        this.formError = this.getErrorMessage(error)
      } finally {
        this.guardando = false
      }
    },

    async eliminar(post) {
      if (!window.confirm(`¿Eliminar la publicación "${post.post_titulo}"?`)) {
        return
      }

      try {
        await useApi().request('/blog/publicaciones/setEliminarPublicacion', {
          method: 'DELETE',
          body: { post_id: post.post_id },
        })
        await this.getPublicaciones()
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

    estadoBadgeClass(estado) {
      const clases = {
        publicado: 'kt-badge-success',
        borrador: 'kt-badge-warning',
        programado: 'kt-badge-primary',
        archivado: 'kt-badge-outline',
      }

      return clases[estado] || 'kt-badge-outline'
    },

    formatDate(value) {
      if (!value) {
        return '—'
      }

      return new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
    },
  },
}
</script>

<template>
  <div class="kt-container-fluid">
    <div class="flex flex-wrap items-center justify-between gap-4 pb-7.5">
      <div>
        <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Blog</p>
        <h1 class="mt-1 text-2xl font-semibold text-mono">Publicaciones</h1>
        <p class="mt-1 text-sm text-secondary-foreground">Crea, edita y consulta las publicaciones del blog.</p>
      </div>

      <button type="button" class="kt-btn kt-btn-primary" @click="abrirNuevo">
        <i class="ki-filled ki-plus text-base" />
        Nueva publicación
      </button>
    </div>

    <div v-if="pageError" class="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
      <i class="ki-filled ki-information-2 mt-0.5 text-base" />
      <span>{{ pageError }}</span>
    </div>

    <div class="kt-card mb-5 min-w-0">
      <div class="kt-card-content flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
        <input v-model="filtros.buscar" class="kt-input sm:max-w-xs" placeholder="Buscar por título o extracto" @keyup.enter="getPublicaciones">
        <select v-model="filtros.post_estado" class="kt-input sm:max-w-[200px]">
          <option value="">Todos los estados</option>
          <option value="borrador">Borrador</option>
          <option value="programado">Programado</option>
          <option value="publicado">Publicado</option>
          <option value="archivado">Archivado</option>
        </select>
        <button type="button" class="kt-btn kt-btn-outline" @click="getPublicaciones">
          <i class="ki-filled ki-search-list text-base" />
          Buscar
        </button>
        <span class="text-xs text-muted-foreground sm:ms-auto">{{ meta.total }} {{ meta.total === 1 ? 'publicación' : 'publicaciones' }}</span>
      </div>
    </div>

    <div class="kt-card min-w-0 overflow-hidden">
      <div class="app-scrollbar min-w-0 overflow-x-auto">
        <table class="kt-table min-w-[860px] w-full text-left text-sm">
          <thead class="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th class="px-5 py-3 font-medium">Publicación</th>
              <th class="px-5 py-3 font-medium">Categoría</th>
              <th class="px-5 py-3 font-medium">Autor</th>
              <th class="px-5 py-3 font-medium">Estado</th>
              <th class="px-5 py-3 font-medium">Fecha</th>
              <th class="px-5 py-3 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="post in publicaciones" :key="post.post_id" class="border-b border-border last:border-b-0">
              <td class="px-5 py-4">
                <p class="max-w-[320px] truncate font-semibold text-mono" :title="post.post_titulo">{{ post.post_titulo }}</p>
                <p class="mt-0.5 max-w-[320px] truncate font-mono text-[11px] text-muted-foreground" :title="`/post/${post.post_slug}`">/post/{{ post.post_slug }}</p>
              </td>
              <td class="px-5 py-4 text-secondary-foreground">
                <span class="block max-w-[180px] truncate" :title="post.categoria?.categoria_nombre || '—'">{{ post.categoria?.categoria_nombre || '—' }}</span>
              </td>
              <td class="px-5 py-4 text-secondary-foreground">
                <span class="block max-w-[180px] truncate" :title="post.autor?.autor_nombre || '—'">{{ post.autor?.autor_nombre || '—' }}</span>
              </td>
              <td class="whitespace-nowrap px-5 py-4">
                <span class="kt-badge kt-badge-outline kt-badge-sm capitalize" :class="estadoBadgeClass(post.post_estado)">
                  {{ post.post_estado }}
                </span>
              </td>
              <td class="whitespace-nowrap px-5 py-4 font-mono text-xs text-muted-foreground">{{ formatDate(post.post_publicado_at || post.post_created_at) }}</td>
              <td class="whitespace-nowrap px-5 py-4">
                <div class="flex justify-end gap-2">
                  <button type="button" class="kt-btn kt-btn-sm kt-btn-outline whitespace-nowrap" @click="abrirEditar(post)">
                    <i class="ki-filled ki-notepad text-sm" />
                    Editar
                  </button>
                  <button type="button" class="kt-btn kt-btn-sm kt-btn-outline whitespace-nowrap" @click="eliminar(post)">
                    <i class="ki-filled ki-trash text-sm" />
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!publicaciones.length">
              <td colspan="6" class="px-5 py-10 text-center text-sm text-muted-foreground">No hay publicaciones para mostrar.</td>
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
      :aria-label="form.post_id ? 'Editar publicación' : 'Nueva publicación'"
      @click.self="showModal = false"
    >
      <div class="kt-card w-full max-w-3xl">
        <div class="kt-card-header flex items-center justify-between">
          <h2 class="kt-card-title">{{ form.post_id ? 'Editar publicación' : 'Nueva publicación' }}</h2>
          <button type="button" class="kt-btn kt-btn-icon kt-btn-ghost" aria-label="Cerrar" @click="showModal = false">
            <i class="ki-filled ki-x text-lg" />
          </button>
        </div>

        <div class="kt-card-content grid gap-5 p-5 lg:p-7.5">
          <div class="grid gap-5 md:grid-cols-2">
            <div class="flex flex-col gap-2 md:col-span-2">
              <label for="post_titulo" class="text-sm font-medium text-mono">Título</label>
              <input id="post_titulo" v-model="form.post_titulo" class="kt-input" placeholder="Título de la publicación">
            </div>

            <div class="flex flex-col gap-2">
              <label for="categoria_id" class="text-sm font-medium text-mono">Categoría</label>
              <select id="categoria_id" v-model="form.categoria_id" class="kt-input">
                <option value="" disabled>Selecciona una categoría</option>
                <option v-for="categoria in categorias" :key="categoria.categoria_id" :value="categoria.categoria_id">{{ categoria.categoria_nombre }}</option>
              </select>
            </div>

            <div class="flex flex-col gap-2">
              <label for="autor_id" class="text-sm font-medium text-mono">Autor</label>
              <select id="autor_id" v-model="form.autor_id" class="kt-input">
                <option value="" disabled>Selecciona un autor</option>
                <option v-for="autor in autores" :key="autor.autor_id" :value="autor.autor_id">{{ autor.autor_nombre }}</option>
              </select>
            </div>

            <div class="flex flex-col gap-2">
              <label for="post_tipo" class="text-sm font-medium text-mono">Tipo</label>
              <select id="post_tipo" v-model="form.post_tipo" class="kt-input">
                <option value="articulo">Artículo</option>
                <option value="review">Review</option>
                <option value="top">Top</option>
                <option value="curiosidad">Curiosidad</option>
                <option value="noticia">Noticia</option>
              </select>
            </div>

            <div class="flex flex-col gap-2">
              <label for="post_estado" class="text-sm font-medium text-mono">Estado</label>
              <select id="post_estado" v-model="form.post_estado" class="kt-input">
                <option value="borrador">Borrador</option>
                <option value="programado">Programado</option>
                <option value="publicado">Publicado</option>
                <option value="archivado">Archivado</option>
              </select>
            </div>

            <div class="flex flex-col gap-2 md:col-span-2">
              <label for="post_extracto" class="text-sm font-medium text-mono">Extracto</label>
              <textarea id="post_extracto" v-model="form.post_extracto" class="kt-input min-h-20 py-2" placeholder="Resumen corto para el listado"></textarea>
            </div>

            <div class="flex flex-col gap-2 md:col-span-2">
              <label for="post_contenido" class="text-sm font-medium text-mono">Contenido</label>
              <textarea id="post_contenido" v-model="form.post_contenido" class="kt-input min-h-56 py-2 font-mono text-xs" placeholder="HTML o contenido de la publicación"></textarea>
            </div>
          </div>

          <div class="flex flex-wrap gap-6 text-sm text-secondary-foreground">
            <label class="inline-flex items-center gap-2">
              <input v-model="form.post_destacado" type="checkbox" class="accent-blue-600">
              Destacado
            </label>
            <label class="inline-flex items-center gap-2">
              <input v-model="form.post_tiene_spoilers" type="checkbox" class="accent-blue-600">
              Contiene spoilers
            </label>
            <label class="inline-flex items-center gap-2">
              <input v-model="form.post_permite_comentarios" type="checkbox" class="accent-blue-600">
              Permite comentarios
            </label>
          </div>

          <div v-if="formError" class="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700" role="alert">
            <i class="ki-filled ki-information-2 mt-0.5 text-base" />
            <span>{{ formError }}</span>
          </div>

          <div class="flex justify-end gap-2.5">
            <button type="button" class="kt-btn kt-btn-outline" @click="showModal = false">Cancelar</button>
            <button type="button" class="kt-btn kt-btn-primary" :disabled="guardando" @click="guardar">
              <i v-if="guardando" class="ki-filled ki-arrows-circle animate-spin text-base" />
              {{ guardando ? 'Guardando…' : 'Guardar publicación' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
