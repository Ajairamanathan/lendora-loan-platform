import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        lendora: {
          navy: "#101D35",
          "navy-light": "#1A2C4E",
          "navy-dark": "#0A1324",
          teal: "#16C7C2",
          "teal-dark": "#11A8A3",
          "teal-soft": "#E6F9F8",
          bg: "#F5F7FA",
          grey: "#9AA9BC",
          border: "#E2E8F0"
        }
      },
      fontFamily: {
        sans: ["Inter", "Manrope", "system-ui", "sans-serif"],
        display: ["Manrope", "Inter", "system-ui", "sans-serif"]
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(16, 29, 53, 0.06), 0 1px 2px -1px rgba(16, 29, 53, 0.04)",
        elevated: "0 10px 25px -5px rgba(16, 29, 53, 0.08), 0 4px 10px -2px rgba(16, 29, 53, 0.04)"
      }
    }
  },
  plugins: []
};

export default config;
