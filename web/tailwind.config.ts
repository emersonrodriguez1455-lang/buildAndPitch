import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1A120E",
        parchment: "#F4E7D4",
        paper: "#FBF6EE",
        cherry: "#7C2430",
        line: "#E0D2C0",
        leaf: "#1F6B45",
        "leaf-deep": "#0E3D28",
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
