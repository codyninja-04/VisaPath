import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Calm, trustworthy palette. Muted blues and greens, nothing flashy.
        ink: {
          DEFAULT: "#0f1c2e",
          soft: "#33455c",
          faint: "#6b7a90",
        },
        surface: {
          DEFAULT: "#f7f9fc",
          card: "#ffffff",
          sunken: "#eef2f7",
        },
        brand: {
          50: "#eef4fb",
          100: "#d7e6f6",
          500: "#2f6fb0",
          600: "#265e96",
          700: "#1f4d7c",
        },
        band: {
          low: "#d64545",
          borderline: "#e0a02c",
          good: "#5aa469",
          strong: "#2f7d4f",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
