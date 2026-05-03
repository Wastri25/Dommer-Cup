/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff',
          100: '#d9ecff',
          500: '#1d6fea',
          600: '#155fcb',
          700: '#114ea6',
        },
      },
    },
  },
  plugins: [],
}
