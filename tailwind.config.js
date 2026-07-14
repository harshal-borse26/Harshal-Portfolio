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
        success: "#2E7D32",
      },
      fontFamily: {
        heading: ['"Playfair Display"', "serif"],
        body: ['"IBM Plex Mono"', "monospace"],
        nav: ["Inter", "sans-serif"],
      },
      fontSize: {
        display: "clamp(2.5rem, 8vw, 6rem)", // for huge headings
        h1: "clamp(2rem, 5vw, 3.75rem)",
        h2: "clamp(1.5rem, 4vw, 2.5rem)",
        body: "clamp(0.875rem, 2vw, 1rem)",
      },
    },
  },
  plugins: [],
};
