/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Deep periwinkle / soft indigo — the primary accent.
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
        // Neutral near-black surfaces for dark mode. Pure black page
        // background, with each step up reading as "raised" — cards, then
        // hover states, then borders. Kept hueless so it reads as black
        // rather than the blue-tinted slate it replaces.
        night: {
          950: '#000000', // page background
          900: '#0b0b0d', // cards / panels
          800: '#17171b', // hover, elevated surfaces, card borders
          700: '#26262c', // input borders
          600: '#3a3a42',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        // Soft, diffuse lifts rather than hard drop-shadows.
        soft: '0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -12px rgba(15,23,42,0.10)',
        lift: '0 2px 4px rgba(15,23,42,0.04), 0 18px 40px -18px rgba(79,70,229,0.28)',
        float: '0 8px 40px -8px rgba(15,23,42,0.18)',
      },
      backgroundImage: {
        // Light periwinkle/lavender wash.
        'app-light':
          'linear-gradient(160deg, #eef2ff 0%, #f1f5f9 55%, #e0e7ff 100%)',
        'app-dark':
          'linear-gradient(160deg, #000000 0%, #070709 55%, #0c0c11 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        shimmer: 'shimmer 1.6s linear infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
