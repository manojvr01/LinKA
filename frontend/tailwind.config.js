const breakerBay = {
  50: '#f3faf8',
  100: '#d8efea',
  200: '#b0dfd6',
  300: '#80c8bd',
  400: '#51a399',
  500: '#3c9087',
  600: '#2e736d',
  700: '#285d59',
  800: '#244b49',
  900: '#21403e',
  950: '#0f2424',
};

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
        'breaker-bay': breakerBay,
        'golden-grass': goldenGrass,
        brand: breakerBay,
      },
    },
  },
  plugins: [],
};
