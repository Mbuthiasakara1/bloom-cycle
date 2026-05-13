/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rose: {
          primary: '#E8365D',
          light: '#FFE4EC',
          deep: '#C4183C',
        },
        plum: {
          primary: '#7B3FA0',
          light: '#EDE0F5',
          deep: '#5A2275',
        },
        cream: '#FFF8F9',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        serif: ['DM Serif Display', 'serif'],
      },
    },
  },
  plugins: [],
}