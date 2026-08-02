/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: '#0d0508',
        surface: '#160a10',
        crimson: {
          400: '#ff5f7a',
          500: '#ff2d55',
          600: '#e01540',
          700: '#a80f30'
        },
        grape: {
          300: '#c4a7ff',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#6d28d9',
          700: '#4c1d95'
        },
        ember: '#ff7a3d'
      },
      fontFamily: {
        display: ['"Chakra Petch"', 'sans-serif'],
        body: ['"Manrope"', 'sans-serif']
      },
      boxShadow: {
        glow: '0 0 24px rgba(255, 45, 85, 0.25)',
        'glow-purple': '0 0 24px rgba(139, 92, 246, 0.25)',
        glass: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 32px rgba(0,0,0,0.45)'
      },
      animation: {
        'fade-up': 'fadeUp 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        'pop-in': 'popIn 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'pulse-soft': 'pulseSoft 2.4s ease-in-out infinite'
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.88)' },
          '100%': { opacity: '1', transform: 'scale(1)' }
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' }
        }
      }
    }
  },
  plugins: []
}
