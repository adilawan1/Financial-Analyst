import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        base: "#080B14",
        card: "#0D1120",
        elevated: "#161927",
        "border-dim": "#1E2233",
        "border-bright": "#2D3356",
        accent: "#6366F1",
        "accent-dim": "rgba(99,102,241,0.15)",
        cyan: "#06B6D4",
        success: "#10B981",
        warning: "#F59E0B",
        danger: "#EF4444",
        "text-primary": "#F1F5F9",
        "text-muted": "#94A3B8",
        "text-dim": "#64748B",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      boxShadow: {
        card: "0 0 0 1px rgba(30,34,51,0.8), 0 4px 24px rgba(0,0,0,0.4)",
        glow: "0 0 24px rgba(99,102,241,0.25)",
        "glow-cyan": "0 0 24px rgba(6,182,212,0.2)",
      },
      backgroundImage: {
        "grid-pattern":
          "radial-gradient(rgba(99,102,241,0.07) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-size": "24px 24px",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        shimmer: "shimmer 2s linear infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
