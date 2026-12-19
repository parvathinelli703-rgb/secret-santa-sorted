/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        evergreen: {
          DEFAULT: '#0F2A22',
          soft: '#173B30',
          muted: '#214D40',
          ink: '#0A1E18',
        },
        cream: {
          DEFAULT: '#F6F1E7',
          soft: '#EFE8DA',
          deep: '#E3D9C5',
        },
        gold: {
          DEFAULT: '#C8A24A',
          soft: '#D9BC73',
          deep: '#745617', // WCAG AA dark bronze for small text on cream
        },
        berry: {
          DEFAULT: '#7B273A',
          soft: '#94354B',
          pale: '#F4E4E7',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 24px 60px -24px rgba(10, 30, 24, 0.45)',
        card: '0 10px 30px -15px rgba(15, 42, 34, 0.25)',
      },
    },
  },
  plugins: [],
};
