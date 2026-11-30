/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#080b16',
          900: '#0b1020',
          800: '#121a30',
          700: '#1b2542'
        },
        brand: {
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9'
        }
      },
      boxShadow: {
        glow: '0 18px 50px -20px rgba(124, 58, 237, 0.65)',
        card: '0 10px 30px -18px rgba(0, 0, 0, 0.9)'
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' }
        }
      },
      animation: {
        'fade-in': 'fade-in 240ms ease-out',
        shimmer: 'shimmer 1.6s infinite'
      }
    }
  },
  plugins: []
}
