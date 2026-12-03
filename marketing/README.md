# Marketing · RACESETUP

> **Nada de esta carpeta se ha publicado.** Son materiales listos para revisar, adaptar y publicar manualmente.

## Reglas de comunicación (obligatorias)

1. **Sin testimonios, clientes, cifras de uso ni resultados inventados.** Las primeras reseñas o casos se publican solo cuando sean reales y con permiso explícito.
2. **Sin compatibilidades inventadas.** No se nombran marcas de cronómetros, dataloggers ni dispositivos. Se dice «importa CSV/TXT» y nada más.
3. **Sin promesas de rendimiento.** Nunca «baja X décimas» ni «rueda más rápido». Lo que sí se dice: «registra», «compara», «entiende», «comparte».
4. **Sin consejos de reglaje** en ningún contenido. Si alguien pregunta en comentarios qué poner, la respuesta es: consulta con tu técnico.
5. **Sin precios ni planes.** No hay monetización activa. Se puede decir «crear cuenta gratis».
6. Las capturas muestran **datos ficticios de demostración** (por ejemplo, «Circuito Demo Norte»). No se presentan como sesiones reales de un piloto.
7. Motos o circuitos reales en fotos o vídeos solo con derechos de imagen y sin dar a entender ningún patrocinio.

## Índice

| Archivo | Contenido |
|---|---|
| [BRAND.md](BRAND.md) | Identidad: colores, tipografías, logotipo, tono de voz |
| [SALES_COPY.md](SALES_COPY.md) | Propuesta de valor, claims, textos para la web, tiendas y anuncios |
| [TIKTOK_SCRIPTS.md](TIKTOK_SCRIPTS.md) | 8 guiones de vídeo corto (TikTok, Reels, Shorts) |
| [INSTAGRAM.md](INSTAGRAM.md) | 12 publicaciones con copy, hashtags y la imagen asociada |
| [CALENDAR.md](CALENDAR.md) · [calendar.csv](calendar.csv) | Calendario de contenidos de 8 semanas |
| [SEO.md](SEO.md) | Estrategia SEO de la web |

## Recursos gráficos generados (`assets/`)

Todos se regeneran con `node scripts/render-marketing.mjs`. Las capturas de la app se toman antes con `node scripts/capture-screenshots.mjs`.

| Archivo | Formato | Uso |
|---|---|---|
| `logo/logo-horizontal-dark.png` | Horizontal sobre negro | Cabeceras, firmas, presentaciones |
| `logo/logo-mark-1024.png` | Símbolo 1024×1024 | Avatar de redes, favicon grande |
| `logo/logo-stacked.png` | Vertical | Portadas y merchandising |
| `web/og.png` | 1200×630 | Vista previa al compartir enlaces (también en `apps/web/public/og.png`) |
| `promo/promo-1..3.png` | 1080×1080 | Post cuadrado o anuncio: claim, comparador, tiempos |
| `instagram/ig-01..06.png` | 1080×1350 | Carrusel «Deja la libreta en el box» (6 diapositivas) |
| `tiktok/tiktok-01..03.png` | 1080×1920 | Portadas y escenas de vídeo vertical |

Los logotipos vectoriales originales están en `packages/brand/assets/*.svg`.
