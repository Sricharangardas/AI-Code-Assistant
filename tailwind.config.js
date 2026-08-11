/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        mac: {
          bg: {
            dark: '#0B0F19',
            light: '#F5F7FA',
          },
          sidebar: {
            dark: '#111726',
            light: '#EBF0F5',
          },
          card: {
            dark: 'rgba(21, 29, 46, 0.75)',
            light: 'rgba(255, 255, 255, 0.85)',
          },
          border: {
            dark: 'rgba(255, 255, 255, 0.08)',
            light: 'rgba(0, 0, 0, 0.08)',
          },
          accent: {
            blue: '#3B82F6',
            purple: '#8B5CF6',
            pink: '#EC4899',
            cyan: '#06B6D4',
            green: '#10B981',
          }
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'SF Pro Display', 'Inter', 'sans-serif'],
        mono: ['SF Mono', 'Fira Code', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'mac-glow': '0 0 25px -5px rgba(139, 92, 246, 0.3), 0 0 10px -5px rgba(59, 130, 246, 0.4)',
        'mac-card': '0 8px 32px 0 rgba(0, 0, 0, 0.36)',
        'mac-glass': '0 4px 30px rgba(0, 0, 0, 0.1)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
};
