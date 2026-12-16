/** @type {import('tailwindcss').Config} */
// Colour scheme: rich chocolate-espresso backgrounds, cream text,
// amber (#FD9800) buttons/accents and the orange (#F85A00) logo.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // accent (amber). `brand-700` is the main accent used for buttons, links and highlights.
        brand: { DEFAULT: '#FD9800', 50: '#3A2617', 100: '#4D321C', 600: '#E98C00', 700: '#FD9800', 800: '#FFB547' },
        logo: '#F85A00',
        // text on dark backgrounds
        ink: { DEFAULT: '#FBF7F3', 2: '#E9DFD5', 3: '#C9BBAE' },
        sand: '#E2CFB6',
        // surfaces
        paper: '#1A0F09', // page background (deep espresso)
        band: '#24150D', // alternate section background
        coal: '#170D08', // darker band
        card: '#2A1810', // cards, panels
        chip: '#3A2416',
        line: '#45301F', // borders
        night: '#110804', // footer and dark bands
        onaccent: '#141006', // text on amber buttons (AA contrast)
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      maxWidth: { site: '76rem' },
    },
  },
  plugins: [],
};
