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
        deep: '#060607',
        panel: '#151518',
        panel2: '#1A1A1E',
        ivory: '#FDFAF3',
        paper: '#F6EFE0',
        cream: '#D3C6AB',
        stone: '#A39883',
        stoneDark: '#6B6252',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        draw: { from: { strokeDashoffset: '1000' }, to: { strokeDashoffset: '0' } },
        spin: { to: { transform: 'rotate(360deg)' } },
        bob: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
      },
      animation: {
        draw: 'draw 3.5s ease-out forwards',
        'spin-slow': 'spin 60s linear infinite',
        bob: 'bob 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
