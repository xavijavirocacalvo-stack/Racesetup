/** Web comercial: exportación estática (HTML/CSS/JS) desplegable en cualquier hosting gratuito. */
/** @type {import('next').NextConfig} */
export default {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  transpilePackages: ["@racesetup/brand"],
};
