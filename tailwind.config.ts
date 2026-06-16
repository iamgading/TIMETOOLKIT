import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Base surfaces — themeable via CSS variables (channel format)
        base: {
          DEFAULT: "rgb(var(--bg) / <alpha-value>)",
          800: "rgb(var(--bg) / <alpha-value>)",
          700: "rgb(var(--surface) / <alpha-value>)",
          600: "rgb(var(--surface-2) / <alpha-value>)",
          500: "rgb(var(--surface-3) / <alpha-value>)",
        },
        line: "rgb(var(--line) / <alpha-value>)",
        // Accents (constant across themes)
        primary: {
          DEFAULT: "#6366f1",
          fg: "rgb(var(--primary-fg) / <alpha-value>)",
        },
        success: "#14b8a6",
        warning: "#f59e0b",
        danger: "#f43f5e",
        info: "#64748b",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "10px",
        btn: "6px",
        pill: "20px",
      },
      transitionDuration: {
        DEFAULT: "180ms",
      },
    },
  },
  plugins: [],
};

export default config;
