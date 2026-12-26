/** @type {import('tailwindcss').Config} */
// Colours come from CSS variables set at runtime from SITE_CONFIG.theme
// (see src/lib/site.ts), so this file never changes per site.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--primary) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        bg: 'rgb(var(--bg) / <alpha-value>)',
        ink: '#1C1712',
        surface: '#FFFFFF',
        muted: '#F1EBDC',
        line: '#E6DCC4',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
