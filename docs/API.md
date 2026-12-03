# API REST · v1

- **Base:** `/api/v1`.
- **Formato:** JSON en UTF-8.
- **Errores:** `{ "error": "mensaje", "details"?: {...} }` con el código HTTP correspondiente:
  - 400 validación
  - 401 sin sesión
  - 403 sin permiso o CSRF
  - 404 no existe o no es tuyo
  - 409 conflicto
  - 413 cuerpo demasiado grande
  - 429 límite de peticiones

## Autenticación

| Cliente | Cómo se autentica |
|---|---|
| Navegador | Cookie `rs_session` (httpOnly, SameSite=Lax, Secure en producción) |
| App nativa o script | Cabecera `Authorization: Bearer <token>` |

- **Bearer:** el token se obtiene con `POST /auth/login` enviando `{"email","password","client":"native"}`.
- **CSRF:** las peticiones que modifican datos (POST, PATCH, PUT, DELETE) con cookie deben venir del mismo origen. Se comprueban `Origin` y `Sec-Fetch-Site`. Las peticiones con Bearer no usan cookie, así que no están expuestas a CSRF.

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/register` | `{name, email, password, acceptTerms}` → crea la cuenta y la sesión. Límite: 10/h por IP. |
| POST | `/auth/login` | `{email, password, client?}`. Límite: 60 intentos/15 min por IP y 8 fallos/15 min por email. |
| POST | `/auth/logout` | Cierra la sesión actual. |
| POST | `/auth/forgot` | `{email}` → envía el enlace (1 h). La respuesta es idéntica exista o no la cuenta. Límite: 5/h. |
| POST | `/auth/reset` | `{token, password}` → cambia la contraseña y cierra **todas** las sesiones. |

## Cuenta

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/me` | Perfil. |
| PATCH | `/me` | `{name?, locale?: "es"\|"en", pressureUnit?: "bar"\|"psi"}`. |
| DELETE | `/me` | `{password, confirm: "ELIMINAR"}` → borra la cuenta y todos sus datos. |
| POST | `/me/password` | `{current, password}`. |
| GET | `/me/export` | Descarga JSON con todos tus datos. `?format=csv` devuelve las vueltas en CSV. |

## Recursos técnicos (CRUD genérico)

`{recurso}` ∈ `motorcycles`, `components`, `setups`, `geometry`, `tires`, `tireLogs`, `circuits`, `trackdays`, `sessions`, `laps`.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/{recurso}` | Lista los registros del usuario. Admite filtros por query según el recurso, por ejemplo `?motorcycleId=`, `?circuitId=`, `?status=`, `?trackdayId=`, `?sessionId=`. |
| POST | `/{recurso}` | Crea un registro → `201 {item}`. |
| GET | `/{recurso}/{id}` | Detalle. |
| PATCH | `/{recurso}/{id}` | Actualización parcial. |
| DELETE | `/{recurso}/{id}` | Elimina el registro. Devuelve 409 si otros registros dependen de él, por ejemplo un circuito con jornadas. |

- **Campos:** los acepta `apps/app/src/lib/resources/fields.ts`. Las claves desconocidas se ignoran y los ids referenciados deben pertenecer al usuario.
- **Números:** se admite coma decimal (`"2,1"`).
- **Tiempos:** `"1:42.350"`, `"102.35"` o milisegundos.

## Vueltas

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/session-laps/{sessionId}` | Alta masiva: `{laps:[{lapNumber,timeMs,sectorsMs?,valid?,notes?}], replace?}` (máx. 500). |
| POST | `/session-import/{sessionId}` | Importa CSV: `{csv, mapping?, commit?, replace?}`. Sin `commit` devuelve una vista previa (cabeceras, muestra, mapeo detectado, vueltas y errores por línea). Límite: 1 MB y 1000 vueltas. |

## Asistente

`POST /assistant` acepta `{intent, question?, term?, setupA?, setupB?, trackdayId?, circuitId?}`.

- `intent` ∈ `explain`, `diff`, `incomplete`, `history`, `daySummary`, `free`.
- Devuelve bloques estructurados (texto, tablas, avisos y sugerencias de seguimiento).
- Límite: 120 consultas/h por usuario.

## Informes PDF

`GET /reports/{kind}` admite estos tipos:

| `kind` | Parámetros |
|---|---|
| `setup` | `?id=` |
| `trackday` | `?id=` |
| `compare` | `?a=&b=` |
| `tires` | ninguno |

Con `&inline=1` el PDF se muestra en el navegador en lugar de descargarse.

## Contacto (público)

`POST /contact` acepta `{name, email, subject?, message, privacy: true, website: ""}`.

- `website` es un honeypot y debe ir vacío.
- CORS: solo se aceptan peticiones desde `WEB_URL` y `APP_URL`.
- Límite: 5/h por IP.

## Administración (rol ADMIN)

| Método | Ruta |
|---|---|
| PATCH / DELETE | `/admin/users/{id}` → `{role?, status?}`. Un admin no puede quitarse el rol ni suspenderse a sí mismo. |
| GET / PUT | `/admin/settings` → `{registrationOpen, maintenanceMode, announcement, supportEmail}` |
| GET / POST | `/admin/content`; PATCH / DELETE `/admin/content/{id}` |
| PATCH | `/admin/errors/{id}` (marcar como resuelto) |
| PATCH / DELETE | `/admin/messages/{id}` |

## Salud

`GET /api/health` devuelve `{status, db, latencyMs, version}`, o `503` si la base de datos no responde. Sirve para monitorizar con un servicio gratuito como UptimeRobot.
