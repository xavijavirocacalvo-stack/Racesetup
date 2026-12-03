# Arquitectura

## Visión general

```
┌──────────────────────┐   formulario contacto (CORS)   ┌───────────────────────────────┐
│ apps/web (estático)  │ ─────────────────────────────▶ │ apps/app (Next.js, Node)      │
│ Next export → out/   │   enlaces «Entrar / Crear»      │  ├─ Páginas /app  (piloto)    │
│ CDN gratuito         │ ─────────────────────────────▶ │  ├─ Páginas /admin (admin)    │
└──────────────────────┘                                 │  ├─ API REST /api/v1          │
                                                         │  ├─ Service worker (PWA)      │
                                                         │  └─ Prisma ─▶ PostgreSQL      │
                                                         └───────────────────────────────┘
```

- **Monorepo** con npm workspaces: `apps/app`, `apps/web`, `packages/brand`.
- **App**: Next.js 15 (App Router), React 19, TypeScript, Tailwind. Las páginas son Server Components que leen la base de datos a través de servicios; los formularios e interacciones llaman a la API REST con `fetch`.
- **Web**: Next.js con `output: "export"`, así que es HTML estático y no necesita un servidor.
- **Base de datos**: PostgreSQL mediante Prisma. Funciona con Supabase, Neon o un Postgres propio. Supabase se usa solo como Postgres gestionado; ni su Auth ni su SDK son necesarios.

## Capas de la aplicación (`apps/app/src`)

| Capa | Ruta | Responsabilidad |
|---|---|---|
| Definición de campos | `lib/resources/fields.ts` | Fuente única de cada parámetro: etiqueta, unidad, rango, ayuda en lenguaje sencillo, grupo e importancia. Alimenta formularios, validación, glosario del asistente, comparador e informes. |
| Validación | `lib/resources/schema.ts` | Genera esquemas zod a partir de los campos (admite coma decimal, tiempos `1:42.350`, sectores). Las claves desconocidas se descartan. |
| Servicio genérico | `lib/resources/service.ts` + `registry.ts` | CRUD de todos los recursos. **Todas** las consultas filtran por `userId` y cada referencia (moto, circuito, jornada, etc.) se comprueba como propia. |
| Dominio | `lib/laps.ts`, `lib/analysis/*`, `lib/telemetry/csv.ts` | Vueltas, importación CSV, estadísticas, comparación de tandas y diferencias de setups. |
| Asistente | `lib/assistant/*` | Interfaz `AssistantProvider`; el proveedor `local` usa reglas y datos reales. `safety.ts` aplica la política de seguridad. |
| Informes | `lib/reports/*` | PDFs con pdf-lib (setup, jornada, comparativa, neumáticos). |
| Autenticación | `lib/auth/*` | Contraseñas scrypt, sesiones opacas con hash en BD, recuperación por email. |
| API | `app/api/v1/**` | Rutas REST envueltas por `route()` / `publicRoute()` (`lib/api.ts`), que gestionan auth, CSRF, errores y registro. |
| UI | `app/(auth)`, `app/app`, `app/admin`, `components/` | Páginas y componentes. |

### Recursos REST

`motorcycles`, `components`, `setups`, `geometry`, `tires`, `tireLogs`, `circuits`, `trackdays`, `sessions`, `laps`, todos en `/api/v1/{recurso}` y `/api/v1/{recurso}/{id}`. Detalle en [API.md](API.md).

## Modelo de datos

```
User ─┬─ Session, PasswordResetToken
      ├─ Motorcycle ─┬─ Component
      │              ├─ SuspensionSetup
      │              ├─ GeometryRecord
      │              └─ Tire ── TireLog
      ├─ Circuit ── Trackday ── RidingSession ── Lap
      └─ AuditLog
ContactMessage, ContentBlock, SiteSetting, ErrorLog, RateLimit   (plataforma)
```

- Todos los modelos privados tienen `userId` y se borran en cascada con el usuario.
- Una tanda (`RidingSession`) puede enlazar moto, setup y neumáticos delantero/trasero, y guarda temperatura ambiente, temperatura de pista, meteorología, estado de pista y notas.
- `Lap.sectorsMs` es un `Int[]`, con hasta 10 sectores.
- Los tiempos se guardan en milisegundos enteros y las presiones en bar.

## PWA

- `app/manifest.ts`: nombre, iconos (incluidos los maskable), colores de marca, `display: standalone` y accesos directos.
- `public/sw.js`: precache del shell y de `offline.html`. Los estáticos se sirven *cache-first*, la navegación *network-first* con la página offline como reserva, y la API **nunca** se cachea, para no mezclar datos entre cuentas ni mostrar datos obsoletos.
- `components/InstallApp.tsx`: botón de instalación (`beforeinstallprompt`) e instrucciones para iOS.

### Preparación para app nativa

- La API acepta `Authorization: Bearer <token>`, además de la cookie. `POST /api/v1/auth/login` con `{"client":"native"}` devuelve el token en el cuerpo.
- Toda la lógica vive en la API REST versionada (`/v1`), así que un cliente React Native, Capacitor o Flutter puede reutilizarla sin cambios.
- Los diccionarios (`lib/i18n`) se pueden compartir.

## Internacionalización

`lib/i18n/{es,en}.ts` con `getDict(locale)` y reserva en español. La interfaz está en español. El inglés tiene la estructura y las claves principales, y falta traducir el resto de textos. Las etiquetas de campos están centralizadas en `fields.ts`, lo que facilita moverlas a diccionarios.

## Asistente

```
pregunta ─▶ safety.isAdjustmentRequest? ── sí ─▶ respuesta de seguridad (no recomienda reglajes)
                     │ no
                     ▼
            routeQuestion → explain | diffSetups | incomplete | daySummary | history
                     │                (solo datos del usuario + glosario de fields.ts)
                     ▼
            violatesOutputPolicy? → filtro final
```

Para conectar un modelo de lenguaje en el futuro, implementa `AssistantProvider` en `lib/assistant/` y selecciónalo con `ASSISTANT_PROVIDER`. La política de seguridad se aplica antes y después de la llamada al proveedor, de modo que sigue vigente con cualquiera de ellos.

## Panel de administración

En `/admin`, con acceso solo para el rol `ADMIN` (comprobado en el servidor en cada página y en cada ruta de la API):

| Sección | Contenido |
|---|---|
| Estado | BD, contadores, errores recientes y versión |
| Usuarios | Buscar, suspender o reactivar, cambiar el rol y eliminar |
| Contenido | Bloques de FAQ, novedades y avisos |
| Mensajes | Formulario de contacto |
| Configuración | Registro abierto o cerrado, modo mantenimiento, anuncio y email de soporte |
| Errores | Registro de errores del servidor |
| Registros | Auditoría de accesos y acciones |

## Monetización futura

Está **desactivada y sin implementar**: no hay pasarela, checkout, planes, cuentas comerciales ni cobros. Los puntos preparados son:

- `apps/web/src/config/site.ts` → `COMMERCE = { paymentsEnabled: false, plans: [] }`.
- La configuración del panel de administración muestra «Pagos: desactivado».
- El modelo `User` tiene `role` y `status`. Un futuro modelo `Subscription` se relacionaría 1:1 con `User` sin tocar los datos técnicos.

Activar cobros requeriría, como mínimo, una decisión de negocio, un proveedor de pagos, condiciones de contratación, una política de reembolsos, revisión fiscal y legal, y actualizar las páginas legales. No forma parte de esta entrega.
