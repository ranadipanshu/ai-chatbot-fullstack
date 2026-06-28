/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0F0F12',
          surface: '#17171C',
          raised: '#1E1E24',
          border: '#27272F',
        },
        paper: {
          DEFAULT: '#FAFAF9',
          surface: '#FFFFFF',
          raised: '#F4F3F1',
          border: '#E5E5E0',
        },
        accent: {
          DEFAULT: '#8B7FFF',
          dim: '#6C5FD9',
          light: '#A89BFF',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        pulseBar: {
          '0%, 100%': { opacity: '0.3' },
          '50%': { opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        pulseBar: 'pulseBar 1.2s ease-in-out infinite',
        fadeIn: 'fadeIn 0.25s ease-out',
      },
    },
  },
  plugins: [],
}
