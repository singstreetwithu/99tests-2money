/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#08110e",
        emerald: "#32ff9d",
        champagne: "#d4af37",
        mist: "rgba(255,255,255,0.08)",
      },
      fontFamily: {
        display: ["'Cormorant Garamond'", "serif"],
        sans: ["'Noto Sans SC'", "sans-serif"],
      },
      boxShadow: {
        gold: "0 14px 40px rgba(212, 175, 55, 0.18)",
        glass: "0 18px 60px rgba(0, 0, 0, 0.38)",
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};
