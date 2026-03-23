/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#07070d',
        'bg-secondary': '#0e0e1a',
        'bg-card': '#111122',
        'bg-card-hover': '#161630',
        'bg-code': '#0d1117',
        accent: '#ff6b35',
        'accent-dim': '#cc5529',
        gold: '#ffd700',
        'text-primary': '#e8e8f0',
        'text-secondary': '#9999b0',
        'text-muted': '#666680',
        'track-steel': '#3a3a55',
        border: '#1e1e35',
        'rr-green': '#4ade80',
        'rr-blue': '#60a5fa',
        'rr-red': '#f87171',
        'input-bg': '#0d0d1e',
        'input-border': '#252540',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
