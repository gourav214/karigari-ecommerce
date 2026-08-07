import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#004B49", light: "#C7F8F7", dark: "#002D2B" },
        secondary: { DEFAULT: "#C9A227", light: "#E8C84A", dark: "#A8891E" },
        accent: { DEFAULT: "#D33B36", light: "#F0C2C1", dark: "#982521" },
        bg: { DEFAULT: "#FDFBF7", dark: "#1A1410" },
        surface: { DEFAULT: "#F4F1EA", hover: "#ECE7DC", dark: "#2A221C" },
        ink: { DEFAULT: "#333333", secondary: "#666666", light: "#F5EBE0" },
        border: { DEFAULT: "#E8DDD2", dark: "#3D342C" },
        success: "#5D8A5E",
        warning: "#D4A44A",
        error: "#B34A4A"
      },
      fontFamily: {
        heading: ["var(--font-heading)", "'Cormorant Garamond'", "serif"],
        body: ["var(--font-body)", "Inter", "sans-serif"],
        accent: ["var(--font-accent)", "'Playfair Display'", "serif"],
        num: ["var(--font-num)", "'Space Grotesk'", "sans-serif"]
      },
      borderRadius: {
        xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px", full: "9999px"
      },
      boxShadow: {
        xs: "0 1px 3px rgba(0,0,0,0.06)",
        sm: "0 2px 8px rgba(0,0,0,0.06)",
        md: "0 4px 16px rgba(0,0,0,0.08)",
        lg: "0 8px 32px rgba(0,0,0,0.12)",
        xl: "0 16px 48px rgba(0,0,0,0.16)"
      },
      maxWidth: { container: "1280px" }
    }
  },
  plugins: []
};
export default config;
