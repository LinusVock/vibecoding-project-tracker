/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Barlow Condensed', 'Arial Narrow', 'sans-serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        brand: {
          primary: '#2445D8',
          accent: '#C7DDF5',
        },
        surface: {
          page: '#F7F1E8',
          card: '#FFFCF6',
        },
        text: {
          primary: '#191817',
          muted: '#625B53',
        },
        interaction: {
          ink: '#203655',
          line: '#486689',
        },
        stage: {
          review: '#D9CEFC',
          done: '#B9E6C7',
        },
        type: {
          feature: '#146B59',
          bug: '#963D70',
        },
        due: {
          safe: '#D8E9D1',
          warning: '#F9E4A4',
          overdue: '#F4CEC8',
          neutral: '#E8E3DB',
        },
      },
    },
  },
  plugins: [],
};
