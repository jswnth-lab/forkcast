/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        cloud: '#F5F7FA',
        frost: '#D9E7F5',
        sky: '#5FA8E0',
        mint: '#B9F0DA',
        amber: '#FFD9B3',
        coral: '#FF6B6B',
        ink: '#2C2F36',
        muted: '#8A8F98',
      },
    },
  },
  plugins: [],
};
