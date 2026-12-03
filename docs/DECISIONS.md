# Decisiones técnicas y supuestos

Cada decisión se tomó buscando que el coste fuera bajo, que el código fuera abierto y que se pudiera mantener a largo plazo. Donde faltaba información, se eligió una opción razonable y se documenta aquí.

## Stack evaluado

| Opción | Decisión | Motivo |
|---|---|---|
| **Next.js** | ✅ App y web | Una sola tecnología para SSR, API, PWA y sitio estático. Es open source (MIT) y se aloja gratis en muchos proveedores. |
| **TypeScript** | ✅ | Tipos compartidos entre API, servicios y UI. Reduce errores en un dominio con muchos parámetros numéricos. |
| **Supabase** | ✅ como **Postgres gestionado** | Tiene un plan gratuito con Postgres real. **No** se usan Supabase Auth ni su SDK, para no depender del proveedor: con cambiar `DATABASE_URL` se pasa a Neon, RDS o un Postgres propio. |
| **Vercel** | ⚠️ Válido, con matiz | Es la forma más sencilla de desplegar Next.js, pero el plan **Hobby solo admite uso no comercial**. Para un lanzamiento comercial hay que usar Pro u otro proveedor (ver [DEPLOYMENT.md](DEPLOYMENT.md) y [BUDGET.md](BUDGET.md)). La web estática puede ir en Cloudflare Pages o Netlify sin esa restricción. |
| Prisma | ✅ | Migraciones versionadas, tipos generados y consultas seguras (parametrizadas). |
| Auth propia (scrypt + sesiones en BD) | ✅ | Usa solo `node:crypto`, sin coste ni dependencia externa, y la misma sesión vale para la web y para una app nativa (Bearer). |
| pdf-lib | ✅ | Genera PDFs en el servidor sin navegador ni servicios externos. |
| Gráficas SVG propias | ✅ | Sin librerías pesadas: el bundle es pequeño y se dibujan con los colores de marca. |
| Service worker manual | ✅ | Control total de qué se cachea; la API nunca se cachea. |
| Vitest + Playwright | ✅ | Pruebas unitarias, de integración con una BD real y E2E en escritorio y móvil. |

## Supuestos de producto

1. **Unidades**:
   - presión en **bar** (convención habitual en circuito en Europa);
   - temperaturas en °C;
   - alturas y longitudes en mm;
   - precarga en mm o vueltas, según indique el piloto;
   - clics de compresión y rebote contados **desde cerrado** (se indica en la ayuda).
2. **Telemetría**: no se garantiza compatibilidad con ningún cronómetro ni dispositivo concreto. Se importa CSV/TXT genérico con detección de separador y mapeo de columnas, y se ofrece una plantilla propia.
3. **Límites de importación**: 1 MB y 1000 vueltas por archivo, para proteger el plan gratuito de BD.
4. **Consistencia**: se cuentan las vueltas dentro del 107 % de la mejor. Es una referencia estadística, no un juicio deportivo.
5. **Mejor vuelta teórica**: es la suma de los mejores sectores. Solo se calcula si todas las vueltas tienen el mismo número de sectores.
6. **Idioma**: la interfaz está en español y la estructura i18n permite añadir inglés.
7. **Datos legales**: las páginas legales de la web son una **base** con huecos marcados entre corchetes. No se inventan datos del titular; deben completarse y revisarse antes de publicar.
8. **Sin testimonios ni cifras de clientes** en la web ni en el marketing. Las capturas son de la app real con datos ficticios de demostración, identificados como tales (por ejemplo, «Circuito Demo Norte»).
9. **Asistente**: solo explica, resume y detecta huecos. Ante peticiones de reglaje («¿qué presión pongo?», «¿cuántos clics abro?») responde con un aviso de seguridad y propone consultar a un técnico cualificado.
10. **Eliminación de cuenta**: es inmediata e irreversible, y exige la contraseña y escribir `ELIMINAR`. Antes se puede exportar todo en JSON o CSV.
11. **Administradores**: se crean con `npm run admin:create` o mediante `ADMIN_EMAILS` en el registro. Ningún usuario puede ascenderse a sí mismo.

## Alternativas descartadas

- **Firebase**: base de datos NoSQL y dependencia de proveedor; el dominio es relacional (moto → setup → tanda → vuelta).
- **Supabase Auth**: más acoplamiento y otra pieza que configurar; la auth propia es pequeña y está probada.
- **Librerías de gráficas (Chart.js o Recharts)**: más peso del necesario para líneas y barras simples.
- **Puppeteer para PDFs**: necesita Chromium en el servidor, lo que es incompatible con planes serverless gratuitos.
- **APIs de IA**: tienen coste por uso, que está prohibido en esta fase.
