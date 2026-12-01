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
        brand: breakerBay,
      },
    },
  },
  plugins: [],
};
