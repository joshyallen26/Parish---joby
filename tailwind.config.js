/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
    './src/app/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-manrope)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        'slate-deep': '#263746',
        'gold-muted': '#C5A46D',
        'off-white': '#FAFAF8',
        'grey-light': '#F1F2F0',
        'body-text': '#505B63',
      },
    },
  },
  plugins: [],
};
