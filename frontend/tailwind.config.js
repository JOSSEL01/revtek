/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
      },
      colors: {
        brand: {
          50: '#eef6ff',
          500: '#2f7cf6',
          600: '#1f63d6',
          700: '#1a4fae',
        },
        terminal: {
          bg: '#0a0a0a',
          surface: '#121212',
          elevated: '#1a1a1a',
          border: '#2a2a2a',
          neon: '#00ff9d',
          cyan: '#00b8ff',
          danger: '#ff0055',
        }
      }
    },
  },
  plugins: [],
}