/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#6366f1',
        income: '#22c55e',
        expense: '#ef4444',
      },
    },
  },
  plugins: [],
}
