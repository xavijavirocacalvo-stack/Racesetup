import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "caracteristicas/", "funcionamiento/", "capturas/", "preguntas-frecuentes/", "contacto/", "privacidad/", "aviso-legal/", "condiciones/"];
  return pages.map((p, i) => ({ url: `${SITE.url}/${p}`, changeFrequency: "monthly", priority: i === 0 ? 1 : i < 6 ? 0.8 : 0.3 }));
}
