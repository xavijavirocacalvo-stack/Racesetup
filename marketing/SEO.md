# Estrategia SEO

## Ya implementado en `apps/web`

- HTML estático, rápido y servido desde una CDN.
- `title` y `description` únicos por página, plantilla `%s · RACESETUP` y `lang="es"`.
- Open Graph y Twitter Card con `og.png` (1200×630).
- JSON-LD:
  - `SoftwareApplication` en todo el sitio. No declara precio ni valoraciones, porque no existen.
  - `FAQPage` en Preguntas frecuentes.
- `sitemap.xml` y `robots.txt` generados.
- URLs limpias en español: `/caracteristicas/`, `/funcionamiento/`, `/capturas/`, `/preguntas-frecuentes/`, `/contacto/`.
- Imágenes con `alt` descriptivo y diseño responsive sin desbordamiento.
- La app (`app.` subdominio) queda fuera del índice salvo login y registro. Las páginas privadas requieren sesión.

## Palabras clave objetivo

| Intención | Palabras clave (ES) | Página |
|---|---|---|
| Producto | app setup moto circuito · cuaderno técnico moto · app trackday moto | Inicio, Características |
| Funcionalidad | registrar setup suspensión moto · comparar setups moto · tiempos por vuelta app moto · importar tiempos csv moto | Características, Funcionamiento |
| Educativa (long tail) | cómo medir el SAG · qué es el rebote de la horquilla · precarga suspensión moto qué es · presión neumáticos frío caliente circuito · qué anotar en un trackday | Futuro blog o guías |
| Categoría | setup pitbike · setup supermotard circuito · reglajes supersport (solo informativo) | Guías por categoría |

## Plan de contenidos (6 meses, 2 artículos al mes)

1. Cómo medir el SAG paso a paso (estático y dinámico).
2. Qué anotar en cada tanda de un trackday: plantilla gratuita.
3. Precarga, compresión y rebote explicados sin jerga.
4. Presión de neumáticos en frío y en caliente: cómo registrarla.
5. Cómo preparar un informe para tu mecánico después de una jornada.
6. Altura de horquilla y altura trasera: qué son y cómo medirlas.
7. Tiempos por sectores: qué significa la mejor vuelta teórica.
8. Consistencia en pista: qué mide el 107 %.
9. Checklist de paddock para tu primer trackday.
10. Cómo organizar el historial de neumáticos.
11. Exportar tiempos a CSV: formato y columnas habituales (genérico, sin marcas).
12. Pitbike en circuito: qué datos conviene registrar.

**Reglas editoriales:**
- Explicar conceptos y métodos de medición, nunca recomendar valores.
- Citar al fabricante o al técnico como fuente de los valores de referencia.
- Cada artículo enlaza a la funcionalidad correspondiente de la app.

Para publicar artículos hará falta una sección `/guias/` en `apps/web`. Su estructura es la misma que la del resto de páginas (MDX o TSX estático).

## SEO técnico pendiente al publicar

1. Configurar el dominio real en `NEXT_PUBLIC_SITE_URL`, que actualiza el canonical, el sitemap y Open Graph.
2. Dar de alta el sitio en Google Search Console y Bing Webmaster Tools y enviar el sitemap.
3. Comprobar Core Web Vitals con PageSpeed Insights.
4. Conseguir enlaces de forma natural: clubes, organizadores, foros de pilotos y directorios de PWA. **Nunca comprar enlaces.**
5. Preparar una versión en inglés (`/en/`) cuando la app tenga la traducción completa, con `hreflang`.
