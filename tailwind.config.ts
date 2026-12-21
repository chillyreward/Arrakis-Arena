import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#140a05", dusk: "#1f1008", ridge: "#3a1d0d", sand: "#f3cf9c", dune: "#e0a468",
        spice: "#c8541a", flame: "#f0802c", fremen: "#3b6fd8", bone: "#f3e9d2", ash: "#8a7a62",
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', "serif"],
        sans: ['"Inter Variable"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
