import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0a0a0b",
          900: "#111113",
          800: "#19191c",
          700: "#232327",
          600: "#2f2f34",
        },
        bone: {
          50: "#f6f2ec",
          200: "#d9d3c9",
          400: "#9d978d",
        },
        ember: {
          400: "#ff7a45",
          500: "#f25c2a",
          600: "#d44a1b",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Impact", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
