import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "RACESETUP",
    short_name: "RACESETUP",
    description: "Setups, neumáticos, jornadas y tiempos de tu moto de circuito.",
    lang: "es",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#111315",
    theme_color: "#111315",
    categories: ["sports", "utilities", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Nueva jornada", url: "/app/nuevo/trackdays", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Tiempos", url: "/app/tiempos", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
