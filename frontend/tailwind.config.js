/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--tw-${name}) / <alpha-value>)`;

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        white: v('white'),
        slate: {
          50: v('slate-50'), 100: v('slate-100'), 200: v('slate-200'), 300: v('slate-300'),
          400: v('slate-400'), 500: v('slate-500'), 600: v('slate-600'), 700: v('slate-700'),
          800: v('slate-800'), 900: v('slate-900'), 950: v('slate-950'),
        },
        purple: {
          50: v('purple-50'), 100: v('purple-100'), 200: v('purple-200'), 300: v('purple-300'),
          400: v('purple-400'), 500: v('purple-500'), 600: v('purple-600'), 700: v('purple-700'),
          800: v('purple-800'), 900: v('purple-900'), 950: v('purple-950'),
        },
        indigo: {
          50: v('indigo-50'), 100: v('indigo-100'), 200: v('indigo-200'), 300: v('indigo-300'),
          400: v('indigo-400'), 500: v('indigo-500'), 600: v('indigo-600'), 700: v('indigo-700'),
          800: v('indigo-800'), 900: v('indigo-900'), 950: v('indigo-950'),
        },
        cyan: {
          50: v('cyan-50'), 100: v('cyan-100'), 200: v('cyan-200'), 300: v('cyan-300'),
          400: v('cyan-400'), 500: v('cyan-500'), 600: v('cyan-600'), 700: v('cyan-700'),
          800: v('cyan-800'), 900: v('cyan-900'), 950: v('cyan-950'),
        },
        brand: {
          50: v('brand-50'), 100: v('brand-100'), 200: v('brand-200'), 300: v('brand-300'),
          400: v('brand-400'), 500: v('brand-500'), 600: v('brand-600'), 700: v('brand-700'),
          800: v('brand-800'), 900: v('brand-900'), 950: v('brand-950'),
        },
      },
    },
  },
  plugins: [],
}
