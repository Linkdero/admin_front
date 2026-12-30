import { KTComponents } from '@keenthemes/ktui/core'

export default defineNuxtPlugin((nuxtApp) => {
  const initialize = () => {
    try {
      KTComponents.init()
    } catch (error) {
      console.error('No se pudo inicializar KTUI', error)
    }
  }

  nuxtApp.hook('app:mounted', () => {
    window.setTimeout(initialize, 0)
  })

  const router = useRouter()

  router.afterEach(() => {
    window.setTimeout(initialize, 50)
  })
})
