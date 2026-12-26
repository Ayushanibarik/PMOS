/** @type {import('tailwindcss').Config} */
const cypress = {
  50: '#F1F6F5',
  100: '#E1ECEA',
  200: '#C2D9D6',
  300: '#96BDB8',
  400: '#5F948F',
  500: '#2E6B68',
  600: '#1B4D4B',
  700: '#143B39',
  800: '#0F2C2B',
  900: '#0B201F',
  950: '#071615',
}

const terracotta = {
  50: '#FCF5F3',
  100: '#F8EAE6',
  200: '#EED1C8',
  300: '#DFAD9F',
  400: '#CE8370',
  500: '#B85A48',
  600: '#9A4535',
  700: '#7D3629',
  800: '#612A20',
  900: '#451E17',
}

const parchment = {
  0: '#FFFFFF',
  50: '#FAF8F4',
  100: '#F6F4EF',
  200: '#EEEAE1',
  300: '#E2DDD2',
  400: '#CFC8BA',
  500: '#9A9386',
  600: '#666056',
  700: '#49443D',
  800: '#2E2B26',
  900: '#1C2321',
}

const clinical = {
  0: '#FFFFFF',
  50: '#F8FAFA',
  100: '#F2F5F5',
  200: '#E4E9E9',
  300: '#CFD7D7',
  400: '#9BA7A7',
  500: '#637070',
  600: '#485353',
  700: '#313A3A',
  800: '#1F2626',
  900: '#131919',
}

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Canonical Penpot V2 Tokens
        cypress,
        terracotta,
        parchment,
        clinical,
        sage: {
          50: '#F2F7F4',
          100: '#E0ECE5',
          200: '#C4DBC9',
          300: '#9DC0A9',
          400: '#6B9A7F',
          500: '#3B7059',
          600: '#2E5B47',
          700: '#274D3C',
          800: '#1E3C2F',
        },
        ochre: {
          50: '#FDF8EE',
          100: '#F9EDD3',
          200: '#EED6A5',
          500: '#A06A14',
          600: '#89590F',
          700: '#754C0B',
        },
        brick: {
          50: '#FDF2F1',
          100: '#FBE2DF',
          200: '#F2C1BC',
          500: '#B3372C',
          600: '#982D24',
          700: '#87261E',
        },
        // Harmonized aliases so secondary screens inherit the V2 palette cleanly
        plum: { ...cypress, 800: cypress[600], 900: cypress[800] },
        ivory: { ...parchment },
        rose: { ...terracotta },
        lavender: { ...cypress },
        slate: {
          50: clinical[50],
          100: clinical[100],
          200: clinical[200],
          300: clinical[300],
          400: clinical[500],
          500: clinical[500],
          600: clinical[600],
          700: clinical[700],
          800: clinical[800],
          900: clinical[900],
        },
      },
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'serif'],
        display: ['Newsreader', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', '"Noto Sans Devanagari"', '"Noto Sans Oriya"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        surface: '0 1px 2px 0 rgba(28, 35, 33, 0.04)',
        raised: '0 4px 16px -4px rgba(28, 35, 33, 0.08)',
        overlay: '0 16px 40px -12px rgba(28, 35, 33, 0.16)',
        // Legacy aliases normalized to V2 depth scale
        subtle: '0 1px 2px 0 rgba(28, 35, 33, 0.04)',
        card: '0 1px 2px 0 rgba(28, 35, 33, 0.04)',
        elevated: '0 4px 16px -4px rgba(28, 35, 33, 0.08)',
      },
      transitionTimingFunction: {
        calm: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
