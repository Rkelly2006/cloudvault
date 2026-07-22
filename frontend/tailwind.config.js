/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'mesh-light':
          'radial-gradient(at 20% 20%, rgba(99,102,241,0.15), transparent 50%), radial-gradient(at 80% 0%, rgba(236,72,153,0.12), transparent 50%), radial-gradient(at 100% 80%, rgba(16,185,129,0.1), transparent 50%)',
        'mesh-dark':
          'radial-gradient(at 20% 20%, rgba(99,102,241,0.25), transparent 50%), radial-gradient(at 80% 0%, rgba(236,72,153,0.15), transparent 50%), radial-gradient(at 100% 80%, rgba(16,185,129,0.12), transparent 50%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
