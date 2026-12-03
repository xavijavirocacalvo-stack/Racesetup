# RACESETUP

Cuaderno técnico digital para pilotos de moto en circuito. Registra setups de suspensión, geometría, neumáticos, jornadas, tandas y tiempos por vuelta; compáralos, genera informes PDF para el mecánico y consulta un asistente que explica los datos sin inventarlos.

El repositorio contiene dos productos conectados:

| Producto | Carpeta | Qué es |
|---|---|---|
| **Aplicación** | `apps/app` | PWA instalable (escritorio, tablet, móvil) con API REST, autenticación, base de datos PostgreSQL y panel de administración. |
| **Web comercial** | `apps/web` | Sitio estático (Inicio, Características, Funcionamiento, Capturas, FAQ, Contacto y páginas legales) con la misma identidad visual. |
| **Marca** | `packages/brand` | Colores, tipografías, logotipo y preset de Tailwind compartidos. |
| **Marketing** | `marketing/` | Identidad de marca, creatividades, guiones, copys, calendario y estrategia SEO. Nada se publica automáticamente. |
| **Documentación** | `docs/` | Arquitectura, decisiones, despliegue, seguridad, API, pruebas, manual de usuario y presupuesto. |

## Arranque rápido (local)

Requisitos: Node 22 (`.nvmrc`), PostgreSQL 14 o superior.

```bash
npm install
cp apps/app/.env.example apps/app/.env      # edita DATABASE_URL, DIRECT_URL, APP_URL, WEB_URL
npm run db:deploy -w @racesetup/app         # aplica migraciones
SEED_DEMO=1 npm run db:seed -w @racesetup/app   # contenido base + cuenta demo (opcional)
npm run admin:create -w @racesetup/app -- admin@tu-dominio.com "Admin" "UnaContraseñaLarga123"
npm run dev:app                             # http://localhost:3000
npm run dev:web                             # http://localhost:3001
```

Cuenta demo (solo si se ejecuta el seed con `SEED_DEMO=1`): `demo@racesetup.local` / `DemoRacesetup2026`. Los datos son ficticios.

## Scripts

| Comando | Acción |
|---|---|
| `npm run build` | Compila app y web |
| `npm test` | Pruebas unitarias e integración (Vitest, BD de pruebas en `apps/app/.env.test`) |
| `npm run test:e2e` | Pruebas E2E con Playwright (escritorio y móvil) |
| `npm run lint` | Comprobación de tipos de ambos proyectos |
| `node scripts/generate-icons.mjs` | Regenera iconos PWA desde los SVG de marca |
| `node scripts/capture-screenshots.mjs` | Captura pantallas reales de la app (cuenta demo) para la web |
| `node scripts/render-marketing.mjs` | Renderiza logos, OG, creatividades de Instagram/TikTok y promos |

## Documentación

- [Arquitectura](docs/ARCHITECTURE.md)
- [Decisiones técnicas y supuestos](docs/DECISIONS.md)
- [Despliegue](docs/DEPLOYMENT.md)
- [Seguridad y privacidad](docs/SECURITY.md)
- [API](docs/API.md)
- [Pruebas](docs/TESTING.md)
- [Manual de usuario](docs/USER_MANUAL.md)
- [Presupuesto mensual](docs/BUDGET.md)
- [Marketing](marketing/README.md)

## Lo que RACESETUP no hace (a propósito)

- No hay pagos, suscripciones, checkout ni pasarelas. La estructura está preparada pero desactivada (`COMMERCE.paymentsEnabled = false`).
- No usa APIs de IA de pago: el asistente funciona con reglas locales y está desacoplado para un proveedor futuro.
- No se integra con dispositivos de cronometraje concretos: importa CSV/TXT genéricos con mapeo de columnas.
- El asistente no recomienda reglajes mecánicos ni inventa datos.
