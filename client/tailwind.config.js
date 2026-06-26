/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefbf4',
          100: '#d7f6e5',
          200: '#afebca',
          300: '#7ddaa7',
          400: '#4ec47e',
          500: '#2aa35f',
          600: '#1d844d',
          700: '#17683e',
          800: '#145335',
          900: '#11442d'
        }
      },
      boxShadow: {
        glow: '0 20px 80px rgba(42, 163, 95, 0.18)'
      },
      backgroundImage: {
        'radial-grid': 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.14) 1px, transparent 0)'
      }
    }
  },
  plugins: []
};
