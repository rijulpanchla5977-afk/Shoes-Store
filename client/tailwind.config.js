/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // JOD Brand — Black + Gold + Silver
        jod: {
          gold:    '#D4A017',  // Primary gold accent
          'gold-light': '#F0C040',
          'gold-dark':  '#A0780A',
          dark:    '#0A0A0F',  // Near-black background
          darker:  '#050508',
          card:    '#111118',
          surface: '#1A1A24',
          border:  '#2A2A38',
          silver:  '#C0C0C8',
          slate:   '#8888A0',
        },
      },
      fontFamily: {
        sans:    ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        display: ['Outfit', 'Playfair Display', 'sans-serif'],
        serif:   ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      backdropBlur: {
        xs: '2px', glass: '16px', heavy: '24px',
      },
      boxShadow: {
        'jod-gold': '0 0 30px rgba(212, 160, 23, 0.35)',
        'jod-gold-sm': '0 0 12px rgba(212, 160, 23, 0.25)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.5)',
        'card-hover': '0 8px 40px rgba(0, 0, 0, 0.7)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.4)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'shimmer': {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(212,160,23,0.4)' },
          '50%':      { boxShadow: '0 0 0 12px rgba(212,160,23,0)' },
        },
      },
      animation: {
        'fade-up':    'fade-up 0.6s ease forwards',
        'shimmer':    'shimmer 2s linear infinite',
        'float':      'float 3s ease-in-out infinite',
        'pulse-gold': 'pulse-gold 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
