import type { Config } from "tailwindcss"
import animate from "tailwindcss-animate"
import typography from "@tailwindcss/typography"

export default {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],

  theme: {
    extend: {
      // ✅ PRIMARY COLOR (your main app color)
      colors: {
        primary: "#0ea5e9",        // main color
        "primary-hover": "#0284c7", // darker shade for hover
        secondary: "#64748b",      // optional gray
        accent: "#22c55e",         // optional green
      },

      // ✅ ANIMATIONS (your existing ones)
      animation: {
        "slide-in-right": "slide-in-right 0.4s ease-out",
        "float": "float 3s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
    },
  },

  plugins: [animate, typography],
} satisfies Config