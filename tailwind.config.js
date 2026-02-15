/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cyber-black': '#050510',
        'cyber-dark': '#121225',
        'neon-blue': '#00f3ff',
        'neon-pink': '#ff00ff',
        'neon-yellow': '#f0f000',
        'neon-purple': '#bd00ff',
        football: {
          primary: '#22c55e',
          dark: '#15803d',
          light: '#4ade80',
        },
        anime: {
          primary: '#a855f7',
          dark: '#6b21a8',
          light: '#c084fc',
        },
        famous: {
          primary: '#eab308',
          dark: '#a16207',
          light: '#facc15',
        },
      },
      fontFamily: {
        display: ['Bai Jamjuree', 'Rajdhani', 'sans-serif'],
        mono: ['Share Tech Mono', 'monospace'],
        body: ['Anuphan', 'sans-serif'],
      },
      boxShadow: {
        'neon-blue': '0 0 5px #00f3ff, 0 0 10px #00f3ff',
        'neon-pink': '0 0 5px #ff00ff, 0 0 10px #ff00ff',
      },
      dropShadow: {
        'neon-blue': '0 0 5px #00f3ff',
        'neon-pink': '0 0 5px #ff00ff',
      },
      aspectRatio: {
        card: '2.5 / 3.5',
      },
      padding: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
      },
      minHeight: {
        touch: '44px',
      },
    },
  },
  plugins: [],
}
