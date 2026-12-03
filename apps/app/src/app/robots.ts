import type { MetadataRoute } from "next";

/** La app no se indexa salvo las páginas públicas de acceso. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/login", "/registro"], disallow: ["/app", "/admin", "/api", "/recuperar", "/restablecer"] }],
  };
}
