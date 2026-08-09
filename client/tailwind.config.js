/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background:    "#060813",   // deep dark blue-black matching reference image
        surface:       "rgba(13, 20, 35, 0.65)",   // translucent glassmorphic blue-gray
        surfaceAlt:    "rgba(22, 32, 56, 0.6)",
        border:        "rgba(255, 255, 255, 0.08)",

        // Primary: electric blue (charts, main items)
        primary:       "#3B82F6",   
        primaryDark:   "#1D4ED8",
        primaryGlow:   "rgba(59, 130, 246, 0.16)",

        // Secondary: soft indigo / violet
        secondary:     "#6366F1",   
        secondaryGlow: "rgba(99, 102, 241, 0.12)",

        // Status colors — tuned for dark UI
        success:       "#10D48E",   // mint green
        warning:       "#F59E0B",   // amber
        danger:        "#EF4444",   // red
        info:          "#38BDF8",   // sky blue

        // Text
        textPrimary:   "#F8FAFC",   // slate-50
        textSecondary: "#8A94A6",   // slate-400
        textMuted:     "#4A5568",   // slate-600
      },
      fontFamily: {
        heading: ["Outfit", "Plus Jakarta Sans", "sans-serif"],
        body:    ["Outfit", "Inter", "sans-serif"],
        code:    ["JetBrains Mono", "monospace"],
      },
      fontWeight: {
        thin:       "300",
        normal:     "400",
        medium:     "500",
        semibold:   "600",
        bold:       "700",
        extrabold:  "800",
        black:      "900",
      },
      borderRadius: {
        pill:  "9999px",
        card:  "20px",
        "2xl": "16px",
        "3xl": "24px",
      },
      boxShadow: {
        primary:    "0 4px 32px rgba(59, 130, 246, 0.22)",
        "primary-sm": "0 2px 16px rgba(59, 130, 246, 0.15)",
        card:    "0 4px 30px rgba(0, 0, 0, 0.5)",
        glow:    "0 0 40px rgba(59, 130, 246, 0.1)",
      },
      backgroundImage: {
        "primary-gradient": "linear-gradient(135deg, #3B82F6 0%, #6366F1 100%)",
        "primary-soft":     "linear-gradient(135deg, rgba(59, 130, 246, 0.12) 0%, rgba(99, 102, 241, 0.06) 100%)",
        "card-gradient":    "linear-gradient(145deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)",
      },
    },
  },
  plugins: [],
}
