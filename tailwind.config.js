/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        axiom: {
          bg: '#0D1117',
          panel: '#161B22',
          border: 'rgba(255,255,255,0.08)',
          accent: '#2F81F7',
          positive: '#3FB950',
          negative: '#F85149',
          warning: '#D29922',
          muted: '#484F58',
        },
      },
      fontFamily: {
        sans: ['Geist', 'Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
