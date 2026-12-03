# Seguridad y privacidad

## Medidas implementadas (y probadas)

| Área | Medida | Prueba |
|---|---|---|
| Contraseñas | scrypt (N=2^15, r=8, p=3, sal aleatoria de 16 bytes), comparación en tiempo constante, mínimo 10 caracteres con letras y números | `services.test.ts` |
| Enumeración de cuentas | Login con email inexistente verifica contra un hash ficticio (mismo coste); recuperación responde igual exista o no | unit |
| Sesiones | Token aleatorio de 32 bytes; en BD solo se guarda su SHA-256; cookie httpOnly + SameSite=Lax + Secure en producción; caducidad 30 días; logout y reset invalidan | unit + E2E |
| Aislamiento de datos | Todas las consultas filtran por `userId`; las referencias se validan como propias; acceso a id ajeno → 404 | `services.test.ts`, E2E «aislamiento HTTP» |
| CSRF | Comprobación de `Origin`/`Sec-Fetch-Site` en métodos que modifican | E2E |
| Fuerza bruta | Límites en BD (funciona en serverless) para login, registro, recuperación, contacto y asistente | unit |
| Validación | zod en todas las entradas; límites de tamaño de cuerpo (500 KB por defecto, 1,1 MB para importación) | unit |
| Inyección SQL | Prisma parametrizado; las dos consultas SQL crudas usan plantillas etiquetadas | revisión |
| XSS | React escapa por defecto; sin `dangerouslySetInnerHTML` con datos de usuario (solo JSON-LD estático en la web) | revisión |
| Cabeceras | CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS en producción | E2E «cabeceras» |
| Admin | Rol comprobado en servidor en cada página y ruta; acciones auditadas; no auto‑degradación | E2E «no admin bloqueado» |
| Errores | Mensajes genéricos al cliente; detalle en `ErrorLog` (sin contraseñas ni tokens) | — |
| PWA | El service worker nunca cachea `/api/*` ni páginas autenticadas offline | revisión |

## Privacidad (RGPD)

- Minimización: solo nombre, email y datos técnicos que el piloto introduce. Sin analítica de terceros, sin cookies de seguimiento (solo la cookie técnica de sesión).
- Portabilidad: exportación JSON/CSV desde el perfil.
- Supresión: eliminación de cuenta inmediata con borrado en cascada.
- Auditoría: `AuditLog` guarda IP y acción (login, cambios de admin, exportación). Se recomienda definir un plazo de conservación (p. ej. 12 meses) y purgar con una tarea programada.
- Las páginas legales de la web son plantillas a completar por el titular y revisar por un profesional.

## Pendiente / recomendaciones para producción

- Configurar SMTP real (sin él los emails de recuperación solo se registran en el servidor).
- Activar backups de la BD (Supabase Pro / Neon tienen PITR; en plan gratuito, `pg_dump` periódico).
- Revisar la CSP: hoy permite `'unsafe-inline'` en scripts por los scripts en línea de Next.js; migrar a nonces si se endurece.
- 2FA (TOTP) no implementado: candidato para una siguiente versión.
- Ejecutar `npm audit` en cada release.
