# Pruebas

## Unitarias e integración (Vitest)

```bash
# BD de pruebas separada (apps/app/.env.test)
createdb racesetup_test
npm test
```

`global-setup.ts` aplica las migraciones a la BD de pruebas antes de ejecutar.

| Archivo | Cubre |
|---|---|
| `format.test.ts` | Parseo/formato de tiempos, sectores, presiones, fechas |
| `analysis.test.ts` | Estadísticas de tanda, consistencia, mejor teórica, comparación de tandas y setups |
| `csv.test.ts` | Detección de separador, comillas, mapeo automático, errores por línea, límites |
| `safety.test.ts` | Detección de peticiones de reglaje (con y sin tildes) y filtro de salida |
| `services.test.ts` | Validación de recursos, **aislamiento entre usuarios**, vueltas e importación, asistente, generación de los 4 PDFs, auth (registro, login, reset), rate limit, exportación y borrado de cuenta |

Resultado de la última ejecución: **47/47 pruebas superadas**.

## E2E (Playwright)

```bash
npm run build -w @racesetup/app
npm run test:e2e        # arranca `next start` si no hay servidor en :3000
```

Proyectos: `desktop` (Chromium 1280×720) y `mobile` (Pixel 7, pruebas etiquetadas `@mobile`).

Flujos cubiertos:

1. Registro de cuenta nueva.
2. Moto → setup → circuito → jornada → tanda → vueltas manuales → importación CSV → informe PDF → asistente.
3. Duplicar setup y comparar; resumen del asistente.
4. Usuario sin rol admin no accede a `/admin`.
5. Aislamiento por HTTP (id de otro usuario → 404) y CSRF (origen ajeno → 403).
6. Exportación y cierre de sesión.
7. Eliminación de cuenta.
8. PWA (manifest, service worker, offline) y cabeceras de seguridad.
9. Panel de administración.
10. Navegación móvil (barra inferior y menú «Más»).

Resultado de la última ejecución: **10/10 superadas**.

## Verificación manual realizada

- Web estática: las 9 páginas responden 200 en escritorio y móvil, sin desbordamiento horizontal ni errores de consola; formulario de contacto envía a la app (CORS) y muestra confirmación.
- Capturas de la web generadas desde la app real con la cuenta demo.
