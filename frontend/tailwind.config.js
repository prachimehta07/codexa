/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["IBM Plex Sans", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        background: '#0a0f1c',
        card: 'rgba(23, 32, 51, 0.6)',
        primary: {
          500: '#6366f1',
          600: '#4f46e5',
        },
        accent: {
          500: '#a855f7',
          600: '#9333ea',
        },
        'app-bg': '#0a0f1c',
        'app-border': 'rgba(255, 255, 255, 0.1)',
        'app-text': '#e5e7eb',
        'app-muted': '#9ca3af',
        'app-danger': '#ef4444',
        'app-green': '#22c55e',
        'app-orange': '#f97316',
        'app-yellow': '#eab308',
        'app-red': '#ef4444',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-glow': 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.15) 0%, rgba(10, 15, 28, 0) 50%)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
