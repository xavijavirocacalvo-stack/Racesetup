# Identidad de marca

## Esencia

**RACESETUP es el cuaderno técnico del piloto.** Es preciso, sobrio y de paddock. Inspirado en la telemetría: líneas de trazado, canales de datos y tipografía de cronometraje.

- **Promesa:** «Tu moto. Tus datos. Cada vuelta cuenta.»
- **Personalidad:** técnica pero cercana, directa, honesta y sin exageraciones.
- **No es:** una app de *gaming*, un «coach mágico» ni una marca agresiva tipo bebida energética.

## Color

| Token | HEX | Uso |
|---|---|---|
| Ink | `#111315` | Fondo principal |
| Graphite | `#34383D` | Superficies, bordes, paneles |
| Lime | `#B7F000` | Acento: CTA, datos destacados, trazado. **Máx. ~10 % de la superficie** |
| White | `#FFFFFF` | Texto principal |
| Señales | rojo `#FF4D4D`, ámbar `#FFB020`, azul `#3DA9FC` | Solo estados (error, aviso, info), nunca decoración |

- Texto lima sobre fondo Ink: contraste correcto.
- Texto Ink sobre botón lima: correcto.
- Lima sobre blanco: **no** usar, porque el contraste no llega.

## Tipografía (todas OFL, gratuitas)

| Rol | Familia | Estilo |
|---|---|---|
| Titulares | **Barlow Condensed** | Bold/ExtraBold, itálica, MAYÚSCULAS |
| Texto | **Inter** | 400/500/600 |
| Datos y etiquetas | **JetBrains Mono** | Tiempos (`1:42.350`), unidades, kickers con tracking amplio |

## Logotipo

- **Símbolo:** un trazo de telemetría (recta, pico y vuelta a la línea base) dentro de un cuadrado graphite. Lo define `MARK_PATH` en `packages/brand/constants.ts`.
- **Logotipo:** RACE en blanco y **SETUP** en lima, con Barlow Condensed itálica.
- **Espacio libre:** como mínimo, la altura de la «R» alrededor del logo.
- **Tamaño mínimo:** símbolo de 16 px y logotipo horizontal de 96 px de ancho.
- **No hacer:**
  - cambiar los colores
  - añadir sombras o degradados
  - deformarlo
  - colocarlo sobre fotos con mucho ruido sin una capa oscura
  - poner el símbolo lima sobre fondo blanco

## Recursos gráficos

- **Rejilla «grid-track»:** fondo de cuadrícula tenue que recuerda a una hoja de telemetría.
- **Kerb:** franja de bordillo rayada, usada con moderación como separador.
- **Trazos:** líneas de velocidad o tiempo, siempre en lima con un brillo suave.
- **Capturas reales** de la app dentro de marcos de móvil o navegador.

## Tono de voz

| Sí | No |
|---|---|
| «Registra lo que cambiaste y compáralo con la siguiente tanda.» | «¡Baja 2 segundos con nuestra IA!» |
| «Cada parámetro tiene una explicación sencilla.» | «La app que usan los profesionales.» (sin pruebas) |
| «Consulta cualquier ajuste con tu técnico.» | «Pon 2 clics más de rebote.» |
| Tutear, frases cortas, verbos de acción. | Tecnicismos sin explicar, exclamaciones en cadena. |

Vocabulario propio: tanda, jornada, setup, clics, SAG, precarga, box, paddock, trackday.
