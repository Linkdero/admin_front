# admin_front

SPA de administración para el backend Laravel `admin_api`.

- Nuxt 4 en modo SPA (`ssr: false`) con Vite.
- Vue 3 con Options API y JavaScript (sin TypeScript).
- Tailwind CSS 4, plantilla **Metronic 9.6** (CSS, Keenicons y assets en `public/metronic`), Iconify y Pinia.
- Proxy Nitro para ocultar la URL del backend.
- Polling automático para reflejar cambios en los registros.
- Recarga en caliente de ambos repositorios: HMR de Nuxt para el frontend y plugin Vite `watchLaravelBackend` para cambios PHP del backend.

## Requisitos

- [Bun](https://bun.sh/) 1.5 o superior.
- El backend `admin_api` disponible en `http://127.0.0.1:8000`.

## Configuración

```bash
bun install
cp .env.example .env
```

`.env` solo contiene la URL privada del backend, usada por el servidor Nuxt:

```dotenv
NUXT_BACKEND_URL=http://127.0.0.1:8000
```

## Desarrollo

En una terminal, inicia el backend:

```bash
cd ../admin_api
php artisan serve
```

En otra, inicia el frontend:

```bash
bun run dev
```

Abre `http://localhost:3000`. Las peticiones a `/backend/*` se reenvían a `http://127.0.0.1:8000/api/*`. La URL de Laravel no se incluye en el código del navegador.

Cambios en `admin_front` se aplican con HMR de Vite. Cambios en archivos `.php` de `admin_api` (`app`, `routes`, `database`, `config`, `bootstrap`) recargan el navegador automáticamente; los cambios en la base de datos se reflejan con el polling de 5 segundos.

## Metronic 9.6

Los assets usados están en `public/metronic/assets` (`css/styles.css`, `vendors/keenicons`, `media/app`) y se cargan en `nuxt.config.js`. El layout y el dashboard usan las clases `kt-*` de Metronic y los iconos `ki-filled ki-*`; el tema claro/oscuro se guarda en `localStorage` (`kt-theme`) y el menú lateral colapsable en `kt-sidebar-collapse`.

## Producción

```bash
bun run build
bun run start
```

El servidor Nitro sirve la SPA y mantiene el proxy. Define `NUXT_BACKEND_URL` en el entorno del servidor.

## Actualización automática

`app/mixins/livePolling.js` ejecuta `refreshData({ silent: true })` cada 5 segundos y al volver a la pestaña. El dashboard consulta `GET /backend/health/getHealth`, cuya propiedad `data.records_revision` cambia cuando se crean, editan o eliminan usuarios; cuando cambia, la interfaz muestra el evento sin recargar la página.

> Nuxt/Vite recargan el código con HMR. Los cambios en la base de datos se detectan por polling; para tiempo real inmediato se puede sustituir por Laravel Reverb/Echo manteniendo `refreshData`.

## Estándares

Consulta `ESTANDARES_FRONTEND.md`. Los estándares del backend están en `../admin_api/ESTANDARES_BACKEND.md`.
