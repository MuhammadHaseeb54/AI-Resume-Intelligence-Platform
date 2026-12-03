/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", '"Inter"', "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["var(--font-ibm-mono)", '"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        syntra: {
          bg: "#F7F9FC",
          ice: "#EEF3FF",
          iceSoft: "#F4F7FE",
          card: "#FFFFFF",
          sidebar: "#FFFFFF",
          text: "#111827",
          muted: "#5B6475",
          border: "#E2E8F5",
          cobalt: "#0047FF",
          cobaltHover: "#003AD6",
          royal: "#032E99",
          amber: "#FFB400",
          orange: "#FF6B00",
        },
        status: {
          success: "#0F8A54",
          warning: "#D97706",
          error: "#DC453E",
          info: "#0047FF",
        },
      },
      boxShadow: {
        editorial: "0 1px 3px rgba(17, 24, 39, 0.04)",
        "editorial-md": "0 10px 28px -6px rgba(0, 71, 255, 0.14), 0 2px 6px rgba(17, 24, 39, 0.04)",
      },
    },
  },
  plugins: [],
};
