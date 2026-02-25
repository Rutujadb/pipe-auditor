/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'sf-blue': '#0070D2',
        'sf-blue-dark': '#005fb2',
        'sf-background': '#F4F6F9',
      },
      boxShadow: {
        card: '0 2px 4px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
};

