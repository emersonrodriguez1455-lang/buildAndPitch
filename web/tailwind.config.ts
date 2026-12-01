import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1C140F",
        parchment: "#F7F1E8",
        paper: "#FFF8EE",
        line: "#E0D2C0",
        leaf: "#1F6B45",
        "leaf-deep": "#0E3D28",
        cherry: "#7A2424",
        ok: "#E4F0E6",
        watch: "#F8E4C4",
        act: "#F6D6D2",
      },
      fontFamily: {
        display: ["var(--font-display)", "Palatino", "Georgia", "serif"],
        sans: ["var(--font-body)", "Segoe UI", "sans-serif"],
      },
      minHeight: { 12: "48px" },
    },
  },
  plugins: [],
};

export default config;
