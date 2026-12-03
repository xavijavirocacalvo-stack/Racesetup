/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require("@racesetup/brand/tailwind-preset")],
  content: ["./src/**/*.{ts,tsx}", "../../packages/brand/**/*.{ts,tsx}"],
  plugins: [],
};
