/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-btn': 'linear-gradient(to right, #7c3aed, #2563eb)',
      },
    },
  },
  plugins: [],
}
