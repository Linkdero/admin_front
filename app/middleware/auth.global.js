export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) {
    return
  }

  const token = window.localStorage.getItem('admin_token')
  const esRutaAuth = to.path.startsWith('/auth/')

  if (!token && !esRutaAuth) {
    return navigateTo('/auth/Login')
  }

  if (token && esRutaAuth) {
    return navigateTo('/')
  }
})
