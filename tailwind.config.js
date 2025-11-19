/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#ec4899', // Pink-500
        secondary: '#fbcfe8', // Pink-200
        accent: '#be185d', // Pink-700
      }
    },
  },
  plugins: [],
}