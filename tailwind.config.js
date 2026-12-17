/** @type {import('tailwindcss').Config} */

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  corePlugins: {
    preflight: false,
  },

  theme: {
    extend: {
      colors: {
        brand: {
          50: "#F3F5FA",
          100: "#E8ECF5",
          500: "#5267A8",
          600: "#43568F",
          700: "#354675",
        },
      },
    },
  },

  plugins: [],
};