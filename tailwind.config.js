/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Plus Jakarta Sans', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] },
      colors: {
        bg: '#060a10', s1: '#0c1220', s2: '#101828', s3: '#172035', s4: '#1e2d44',
        border: '#1c2d47', bord2: '#243353',
        hot: '#f43f5e', warm: '#f59e0b', cold: '#38bdf8', later: '#a78bfa',
      }
    }
  },
  plugins: []
}
