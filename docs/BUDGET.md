# Presupuesto mensual realista

Son precios **orientativos** de los planes públicos de cada proveedor a la fecha de redacción, sin impuestos. Pueden cambiar, así que conviene comprobarlos antes de contratar. No incluye pasarela de pagos, porque no existe.

## Escenario 0 · Desarrollo o beta privada: **0 €/mes** (+ dominio)

| Concepto | Proveedor | Coste |
|---|---|---|
| App (Next.js) | Vercel Hobby (solo uso no comercial) o Render Free | 0 € |
| Web estática | Cloudflare Pages / Netlify Free | 0 € |
| Base de datos | Supabase Free (500 MB; se pausa tras 7 días sin actividad) o Neon Free | 0 € |
| Email transaccional | Brevo Free (≈ 300/día) o Resend Free (≈ 3.000/mes) | 0 € |
| Monitorización | UptimeRobot Free | 0 € |
| Asistente | Reglas locales (sin API de IA) | 0 € |
| Dominio | .com / .es | ≈ 1 €/mes (10–15 €/año) |
| **Total** | | **≈ 1 €/mes** |

**Capacidad estimada:** el registro técnico ocupa poco. Una jornada con 4 tandas y 40 vueltas son unos pocos KB, así que 500 MB dan para miles de usuarios activos ocasionales. El límite práctico es la pausa por inactividad y las reglas de uso no comercial.

## Escenario 1 · Lanzamiento comercial económico: **≈ 6–8 €/mes**

| Concepto | Proveedor | Coste |
|---|---|---|
| App + BD en un VPS (2 vCPU, 4 GB) | Hetzner CX22 o similar | ≈ 4–6 € |
| Copias de seguridad del VPS | Del proveedor (+20 %) | ≈ 1 € |
| Web estática | Cloudflare Pages | 0 € |
| Email | Brevo / Resend Free | 0 € |
| Dominio | | ≈ 1 € |
| **Total** | | **≈ 6–8 €/mes** |

Exige mantener el servidor (actualizaciones, backups y HTTPS con Caddy). Es la opción más barata que permite un uso comercial sin restricciones.

## Escenario 2 · Comercial gestionado (sin servidores): **≈ 45–50 €/mes**

| Concepto | Proveedor | Coste |
|---|---|---|
| App | Vercel Pro (1 miembro) | ≈ 20 $ |
| Base de datos con backups diarios | Supabase Pro | ≈ 25 $ |
| Web | Cloudflare Pages | 0 € |
| Email | Resend / Brevo Free hasta su límite | 0 € |
| Dominio | | ≈ 1 € |
| **Total** | | **≈ 45–50 €/mes** |

## Costes que **no** existen hoy

- APIs de IA: 0 €. El asistente es local. Si en el futuro se conecta un modelo de pago, su coste dependerá del uso y deberá justificarse antes de activarlo.
- Pasarela de pagos o comisiones: no se ha implementado.
- Licencias: todo el stack es open source (MIT o Apache 2.0).

## Costes puntuales a prever (no técnicos)

- Revisión legal de privacidad, aviso legal y condiciones: depende del profesional.
- Marcas: registro en la OEPM o la EUIPO si se quiere proteger el nombre.
- Publicación en tiendas nativas (opcional y futura): Apple Developer ≈ 99 $/año; Google Play ≈ 25 $ en un único pago.
