# Despliegue

Dos piezas independientes:

1. **Aplicación** (`apps/app`): Next.js con servidor Node y PostgreSQL.
2. **Web comercial** (`apps/web`): HTML estático, apto para cualquier CDN.

Dominios recomendados: `racesetup.tld` para la web y `app.racesetup.tld` para la app.

> **Uso comercial.** El plan gratuito *Hobby* de Vercel es solo para uso personal y no comercial. Para una fase de pruebas privada es válido. Para un lanzamiento comercial, usa Vercel Pro o una de las alternativas de abajo. Comprueba siempre las condiciones vigentes de cada proveedor.

---

## 1. Base de datos (PostgreSQL)

### Opción A · Supabase (plan gratuito)

1. Crea un proyecto en supabase.com y elige una región de la UE (por ejemplo Frankfurt).
2. En *Project Settings → Database → Connection string*, copia dos cadenas:
   - **Transaction pooler** (puerto 6543) → `DATABASE_URL`, añadiendo `?pgbouncer=true&connection_limit=1`.
   - **Direct connection** o **Session pooler** (puerto 5432) → `DIRECT_URL`.
3. En el plan gratuito, los proyectos sin actividad durante una semana se pausan. Reactívalos desde el panel o pasa a Pro si se usa a diario.

### Opción B · Neon (plan gratuito)

Crea un proyecto y usa la cadena *pooled* como `DATABASE_URL` y la directa como `DIRECT_URL`.

### Aplicar migraciones y datos iniciales

Desde tu máquina o desde CI, con las variables de producción:

```bash
cd apps/app
DATABASE_URL="..." DIRECT_URL="..." npx prisma migrate deploy
DATABASE_URL="..." DIRECT_URL="..." npm run db:seed          # FAQ y novedades (sin datos demo)
DATABASE_URL="..." DIRECT_URL="..." npm run admin:create -- admin@tu-dominio.com "Nombre" "ContraseñaLargaSegura1"
```

`SEED_DEMO=1` crea la cuenta demo con datos ficticios. Úsalo solo si quieres una cuenta pública de demostración.

---

## 2. Aplicación

### Variables de entorno

| Variable | Obligatoria | Ejemplo | Para qué sirve |
|---|---|---|---|
| `DATABASE_URL` | Sí | `postgresql://…:6543/postgres?pgbouncer=true&connection_limit=1` | Consultas, a través del pooler |
| `DIRECT_URL` | Sí | `postgresql://…:5432/postgres` | Migraciones |
| `APP_URL` | Sí | `https://app.racesetup.tld` | Enlaces en emails y CSRF |
| `WEB_URL` | Sí | `https://racesetup.tld` | CORS del formulario de contacto |
| `ADMIN_EMAILS` | No | `tu@dominio.com` | Rol admin automático al registrarse con ese email |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `MAIL_FROM` | Recomendadas | Brevo, Resend, Amazon SES… | Recuperación de contraseña. Sin SMTP, el email solo queda en el log del servidor. |
| `ASSISTANT_PROVIDER` | No | `local` | Proveedor del asistente (local, sin coste) |

### Opción A · Vercel

1. Importa el repositorio y configura:
   - **Root Directory:** `apps/app`.
   - Activa *Include source files outside of the Root Directory*, porque la app usa `packages/brand`.
2. Build Command: `npm run build` (ejecuta `prisma generate && next build`). Install Command: `npm install` (se ejecuta en la raíz del monorepo).
3. Añade las variables de entorno de la tabla.
4. Asigna el dominio `app.racesetup.tld`.

### Opción B · Netlify o Render

- **Netlify:** usa el runtime de Next.js, que detecta el proyecto automáticamente, con *Base directory* `apps/app` y las mismas variables.
- **Render** (Web Service Node):
  - Build: `npm install && npm run build -w @racesetup/app`.
  - Start: `npm run start -w @racesetup/app`.
  - En el plan gratuito el servicio se suspende cuando no hay tráfico, y la primera petición después tarda unos segundos.

### Opción C · VPS propio (≈ 4–6 €/mes, sin restricciones de uso comercial)

```bash
# Ubuntu 24.04
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
git clone <repo> racesetup && cd racesetup && npm ci
cp apps/app/.env.example apps/app/.env   # editar
npm run build -w @racesetup/app
npx prisma migrate deploy --schema apps/app/prisma/schema.prisma
# Servicio systemd que ejecute: npm run start -w @racesetup/app   (puerto 3000)
# Proxy inverso con HTTPS automático (Caddy):
#   app.racesetup.tld { reverse_proxy localhost:3000 }
```

### Comprobación tras desplegar

- `GET https://app.racesetup.tld/api/health` debe responder `{"status":"ok","db":"ok",...}`.
- Prueba en orden: registro, inicio de sesión, crear una moto y descargar un PDF.
- Abre la app en el móvil y comprueba que se ofrece instalarla («Añadir a pantalla de inicio»).

---

## 3. Web comercial

```bash
cd apps/web
NEXT_PUBLIC_SITE_URL=https://racesetup.tld NEXT_PUBLIC_APP_URL=https://app.racesetup.tld npm run build
# Resultado: apps/web/out (HTML estático)
```

### Dónde alojarla

- **Cloudflare Pages:**
  - Build command: `npm install && npm run build -w @racesetup/web`.
  - Output directory: `apps/web/out`.
  - Variables `NEXT_PUBLIC_*` como arriba.
  - El archivo `public/_headers` aplica las cabeceras de seguridad.
- **Netlify:** mismos comandos; también entiende `_headers`.
- **Cualquier hosting estático o S3:** sube el contenido de `out/`.

### Antes de publicar la web

1. Completa los datos del titular en `apps/web/src/config/site.ts` (`legal`). Las páginas legales muestran un aviso mientras sean una plantilla.
2. Haz que un profesional revise los textos legales.
3. Sustituye `racesetup.example` por el dominio real si no usas `NEXT_PUBLIC_SITE_URL`.

---

## 4. Tareas recurrentes recomendadas

| Tarea | Frecuencia | Cómo |
|---|---|---|
| Copia de seguridad | Diaria o semanal | Backups del proveedor, o `pg_dump "$DIRECT_URL" > backup.sql` desde una tarea programada |
| Purga de `RateLimit`, sesiones caducadas y `AuditLog` antiguos | Mensual | SQL: `DELETE FROM "Session" WHERE "expiresAt" < now();` y similares |
| Revisar Admin → Errores | Semanal | Panel de administración |
| `npm audit` y actualizaciones | En cada release | CI |
| Monitor de `/api/health` | Cada 5 min | UptimeRobot o Better Stack, ambos con plan gratuito |
