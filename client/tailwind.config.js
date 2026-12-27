/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        majorelle: {
          DEFAULT: '#3B5BA5',
          50: '#F1F5FC',
          100: '#E0E9F8',
          200: '#C2D2F0',
          300: '#98B2E3',
          400: '#6A8BD0',
          500: '#3B5BA5',
          600: '#324E93',
          700: '#293F78',
          800: '#1E3262',
          900: '#17264B',
          950: '#0E1730',
          dark: '#1E3A8A',
        },
        terracotta: {
          DEFAULT: '#C46A4A',
          50: '#FBF3EF',
          100: '#F6E3DA',
          200: '#EDC7B6',
          300: '#DFA286',
          400: '#D27F5D',
          500: '#C46A4A',
          600: '#AE563A',
          700: '#90442F',
          800: '#753829',
          900: '#612F24',
        },
        sand: {
          DEFAULT: '#C9A66B',
          50: '#FBF8F1',
          100: '#F5EEDD',
          200: '#EADBB9',
          300: '#DDC491',
          400: '#D2B27B',
          500: '#C9A66B',
          600: '#B38B4E',
          700: '#95703F',
          800: '#7A5C37',
          900: '#654C31',
        },
        paper: '#FAFAF8',
        ink: '#1B2337',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Marcellus', 'Georgia', 'Cambria', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(30, 58, 138, 0.05), 0 10px 30px -14px rgba(30, 58, 138, 0.22)',
        lift: '0 4px 8px rgba(30, 58, 138, 0.06), 0 22px 44px -18px rgba(30, 58, 138, 0.32)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.6)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fadeIn 0.2s ease-out both',
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
        'pop-in': 'popIn 0.25s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
