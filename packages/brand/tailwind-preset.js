/** RACESETUP — preset de Tailwind compartido por la app y la web comercial. */
/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#111315", 900: "#0B0C0D", 800: "#111315", 700: "#181B1E", 600: "#1F2326" },
        graphite: { DEFAULT: "#34383D", 700: "#2A2D31", 600: "#34383D", 500: "#4A4F55", 400: "#6B7178", 300: "#9AA0A6", 200: "#C9CDD1" },
        lime: { DEFAULT: "#B7F000", 600: "#9BCC00", 500: "#B7F000", 300: "#D4FF4D", 100: "#F2FFCC" },
        signal: { red: "#FF4D4D", amber: "#FFB020", blue: "#3DA9FC" },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: { sm: "3px", DEFAULT: "4px", md: "6px", lg: "8px" },
      backgroundImage: {
        "grid-track":
          "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
        "kerb":
          "repeating-linear-gradient(90deg, #B7F000 0 14px, #111315 14px 28px)",
      },
      backgroundSize: { grid: "32px 32px" },
      boxShadow: { glow: "0 0 0 1px rgba(183,240,0,.35), 0 8px 30px -12px rgba(183,240,0,.35)" },
    },
  },
};
