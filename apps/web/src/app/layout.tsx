import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "RACESETUP · Setups, neumáticos y tiempos para pilotos de circuito", template: "%s · RACESETUP" },
  description: SITE.description,
  keywords: ["setup moto circuito", "reglaje suspensión moto", "trackday", "tiempos por vuelta", "SAG moto", "presión neumáticos circuito", "app pilotos moto"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "es_ES", siteName: "RACESETUP", title: "RACESETUP · Cada vuelta cuenta", description: SITE.description, images: [{ url: "/og.png", width: 1200, height: 630, alt: "RACESETUP" }] },
  twitter: { card: "summary_large_image", title: "RACESETUP", description: SITE.description, images: ["/og.png"] },
  icons: { icon: "/icons/icon.svg", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#111315", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "RACESETUP",
    applicationCategory: "SportsApplication",
    operatingSystem: "Web, Android, iOS, Windows, macOS (PWA)",
    inLanguage: "es",
    description: SITE.description,
    url: SITE.url,
  };
  return (
    <html lang="es">
      <body className="min-h-dvh">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-lime focus:px-3 focus:py-2 focus:text-ink">Saltar al contenido</a>
        <Header />
        <main id="contenido">{children}</main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </body>
    </html>
  );
}
