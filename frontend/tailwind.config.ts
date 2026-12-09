import type { Config } from "tailwindcss";

// Palette is the EXISTING builtech.id theme, audited from
// panel_builtech/assets/css/style.css (:root + most-used hex values).
// Dark is the default surface; light mode swaps the same brand hues.
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#003867", // --navy
          amber: "#ffdf00", // --amber
          blue: "#1071a5",
          slate: "#32445c",
          deep: "#122845",
          ink: "#191717",
          orange: "#f49f04",
          gold: "#ffd700",
        },
      },
      borderRadius: { pill: "9999px" },
      fontFamily: {
        sans: ["DM Sans", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      transitionTimingFunction: { smooth: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
} satisfies Config;
