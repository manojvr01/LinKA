const goldenGrass = {
  50: '#fefce8',
  100: '#fdf7c4',
  200: '#fced8c',
  300: '#fadb4a',
  400: '#f6c619',
  500: '#daa40b',
  600: '#c78607',
  700: '#9f5f09',
  800: '#834b10',
  900: '#6f3e14',
  950: '#411f07',
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'golden-grass': goldenGrass,
        brand: goldenGrass,
      },
    },
  },
  plugins: [],
};
