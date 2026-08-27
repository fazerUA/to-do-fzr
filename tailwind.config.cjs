/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/renderer/index.html', './src/renderer/src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        handwritten: ['Caveat', 'Kalam', 'cursive']
      },
      colors: {
        sticky: {
          yellow: '#FFF9C4',
          pink: '#FCE4EC',
          shadow: 'rgba(0, 0, 0, 0.15)'
        }
      },
      boxShadow: {
        sticky: '4px 6px 16px rgba(0, 0, 0, 0.18), 2px 2px 4px rgba(0, 0, 0, 0.08)'
      }
    }
  },
  plugins: []
}
