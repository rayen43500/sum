/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        panel: {
          light: '#f8fafc',
          dark: '#0f172a',
          cardLight: '#ffffff',
          cardDark: '#1e293b',
        },
        sidebar: {
          light: '#0f172a',
          dark: '#090d16',
        },
        water: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0284c7',
          600: '#2563eb',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#0f172a',
        },
        alarm: {
          green: '#10b981',
          orange: '#f59e0b',
          red: '#ef4444',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flow': 'flowAnimation 2s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        flowAnimation: {
          '0%': { strokeDashoffset: '24' },
          '100%': { strokeDashoffset: '0' },
        }
      },
      boxShadow: {
        'water-200': '0 4px 6px -1px rgba(2,132,199,0.2), 0 2px 4px -1px rgba(2,132,199,0.1)',
      },
    },
  },
  plugins: [],
}
