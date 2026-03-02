/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        wine: {
          100: '#f4dbcf',   // Light Orange
          200: '#eac0a8',   // Slightly darker light orange
          300: '#e0b196',   // Custom added
          400: '#d19b71',   // Custom added
          500: '#c2854d',   // Gray Orange (Primary)
          600: '#b37844',   // Custom added
          700: '#c2854d',   // Gray Orange (Primary)
          800: '#a36b3b',   // Darker Gray Orange
          900: '#855228',   // Darkest Gray Orange
        },
      },
      fontFamily: {
        playfair: ['Playfair Display', 'serif'],
        poppins: ['Poppins', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'wine': '0 4px 14px 0 rgba(194, 133, 77, 0.15)',
        'wine-lg': '0 10px 25px -3px rgba(194, 133, 77, 0.1), 0 4px 6px -2px rgba(194, 133, 77, 0.05)',
      },
    },
  },
  plugins: [],
}
