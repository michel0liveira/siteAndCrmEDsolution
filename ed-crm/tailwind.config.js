/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1E58A4',
          darkBlue: '#163E75',
          dark: '#2A2C30',
          light: '#F8FAFC',
        }
      }
    },
  },
  plugins: [],
}
