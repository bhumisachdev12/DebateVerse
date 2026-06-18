import type { Config } from "tailwindcss";

const config: Config = {
  // Dark mode controlled via class on <html>
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // DebateVerse brand palette
      colors: {
        background: {
          DEFAULT: "#0a0a0f",  // near-black, deep space feel
          secondary: "#0f0f1a",
          elevated: "#13131f",
        },
        border: {
          DEFAULT: "#1e1e2e",
          subtle: "#16161f",
        },
        accent: {
          DEFAULT: "#6d5acd",   // electric violet — debate energy
          hover: "#7c6bd6",
          muted: "#6d5acd33",   // 20% opacity for glows
          foreground: "#e0d9ff",
        },
        debate: {
          // Side A vs Side B visual identity
          sideA: "#3b82f6",     // electric blue
          sideB: "#ef4444",     // electric red
          judge: "#f59e0b",     // amber — authority / judgment
        },
        muted: {
          DEFAULT: "#8b8b9e",
          foreground: "#5c5c72",
        },
        foreground: {
          DEFAULT: "#e8e8f0",
          secondary: "#a0a0b8",
          tertiary: "#6b6b80",
        },
      },
      fontFamily: {
        // Clean modern sans stack
        sans: ["var(--font-geist-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "JetBrains Mono", "monospace"],
      },
      borderRadius: {
        "4xl": "2rem",
      },
      // Subtle glow animations for the arena
      boxShadow: {
        "glow-accent": "0 0 24px -4px #6d5acd66",
        "glow-sideA": "0 0 24px -4px #3b82f666",
        "glow-sideB": "0 0 24px -4px #ef444466",
        "card": "0 1px 3px rgba(0,0,0,0.4), 0 0 0 1px #1e1e2e",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(32px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulse_glow: {
          "0%, 100%": { boxShadow: "0 0 16px -4px #6d5acd44" },
          "50%": { boxShadow: "0 0 32px -2px #6d5acd88" },
        },
        // Indeterminate progress bar — used in ArenaStatus
        indeterminate: {
          "0%": { transform: "translateX(-100%)" },
          "50%": { transform: "translateX(150%)" },
          "100%": { transform: "translateX(400%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out forwards",
        "fade-in": "fade-in 0.4s ease-out forwards",
        "slide-up": "slide-up 0.6s cubic-bezier(0.16,1,0.3,1) forwards",
        "pulse-glow": "pulse_glow 3s ease-in-out infinite",
        "indeterminate": "indeterminate 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
