/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "bg-primary": "#050505",
        "bg-secondary": "#0D0D0D",
        "bg-card": "#111111",
        "border-primary": "#242424",
        "border-secondary": "rgba(255,255,255,0.08)",
        "text-primary": "#F5F5F5",
        "text-secondary": "#A1A1AA",
        "text-muted": "#6B7280",
        accent: "#B15A2B",
        "accent-hover": "#C66A36",
        "accent-2": "#C97B4B",
        success: "#2E7D32",
      },
      fontFamily: {
        heading: ['"Playfair Display"', "serif"],
        body: ['"IBM Plex Mono"', "monospace"],
        nav: ["Inter", "sans-serif"],
        playfair: ['"Playfair Display"', "serif"],
        jetbrains: ['"IBM Plex Mono"', "monospace"],
      },
      fontSize: {
        display: "clamp(2.5rem, 8vw, 6rem)",
        h1: "clamp(2rem, 5vw, 3.75rem)",
        h2: "clamp(1.5rem, 4vw, 2.5rem)",
        body: "clamp(0.875rem, 2vw, 1rem)",
      },
      screens: {
        xs: "375px",
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1536px",
      },
    },
  },
  plugins: [],
};
