/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0B1020",
        surface: "#141B34",
        primary: "#4F7DFF",
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#EF4444",
        textPrimary: "#FFFFFF",
        textSecondary: "#94A3B8",
      },
      fontFamily: {
        heading: ["Plus Jakarta Sans", "Sora", "sans-serif"],
        body: ["Inter", "sans-serif"],
        code: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
}
