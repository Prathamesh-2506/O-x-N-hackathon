/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          bg: '#F8FAFC',
          fg: '#0F172A',
          accent: '#2563EB',
          accentSecondary: '#4F7FFF',
        },
        muted: {
          DEFAULT: '#F1F5F9',
          fg: '#64748B',
        },
        border: '#E2E8F0',
        card: '#FFFFFF',
        success: '#16A34A',
        warning: '#D97706',
        error: '#DC2626',
        info: '#2563EB',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Georgia', 'serif'], // Restrained serif for branding/titles
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
