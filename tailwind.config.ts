import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#120b06", dusk: "#1c1209", ridge: "#2a1b0e", sand: "#e6cfa3", dune: "#c9a36a",
        spice: "#d2691e", flame: "#f08a3c", fremen: "#3b6fd8", bone: "#f3e9d2", ash: "#8a7a62",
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
