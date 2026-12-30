# admin_front — guía para agentes

Lee y sigue `ESTANDARES_FRONTEND.md` antes de modificar el proyecto.

- SPA con Nuxt 4 (`ssr: false`), Vue 3 y Vite. JavaScript, sin TypeScript.
- Usa Options API; no `<script setup>` ni Composition API en componentes.
- Bun es el gestor de paquetes y runtime. No agregar dependencias sin necesidad.
- Estilos con Tailwind CSS 4 y la plantilla Metronic 9.6 (`public/metronic`, clases `kt-*`, iconos Keenicons `ki-*`). No editar el CSS compilado de Metronic.
- Iconify (`@nuxt/icon`) queda disponible para iconos adicionales.
- No apagar los servidores de desarrollo sin pedirlo; `watchLaravelBackend` recarga el navegador al cambiar PHP del backend.
- Estado global con Pinia en `app/stores`.
- Páginas en `app/pages/{modulo}/`, componentes de módulo en `app/components/{modulo}/` y globales en `app/components/globales/`.
- Todas las peticiones al backend pasan por `useApi()` con `/backend/{entidad}/{funcion}`; el proxy Nitro reenvía a Laravel. La respuesta es `{status, message, data}`: usar `response.data`.
- `NUXT_BACKEND_URL` es privada del servidor. Nunca exponerla en `runtimeConfig.public`.
- Para auto-refresco de datos usa el mixin `livePolling` y define `refreshData({ silent })`.
- Verifica con `bun run build` y, si es posible, `bun run dev`.
