/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1e3a8a',
        secondary: '#059669',
        danger: '#dc2626',
        warning: '#d97706',
        success: '#059669',
      },
    },
  },
  plugins: [],
}