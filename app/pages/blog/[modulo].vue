<script>
export default {
  name: 'BlogModuloEnConstruccionPage',

  computed: {
    moduloNombre() {
      return this.$route.params.modulo
    },
  },
}
</script>

<template>
  <div class="kt-container-fluid">
    <div class="kt-card mx-auto min-w-0 max-w-2xl">
      <div class="kt-card-content flex flex-col items-center p-6 text-center sm:p-10">
        <span class="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <i class="ki-filled ki-technology-4 text-2xl" />
        </span>
        <p class="mt-5 text-xs font-medium uppercase tracking-wider text-muted-foreground">Módulo Blog</p>
        <h1 class="mt-1 text-2xl font-semibold text-mono">{{ moduloNombre }}</h1>
        <p class="mt-3 max-w-md text-sm leading-6 text-secondary-foreground">
          Este submódulo está en construcción. Por ahora puedes gestionar Publicaciones y Autores.
        </p>
        <NuxtLink to="/blog/Publicaciones" class="kt-btn kt-btn-primary mt-6">
          Ir a Publicaciones
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
