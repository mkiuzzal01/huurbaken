import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#193747',
          'navy-dark': '#122834',
          green: '#456B58',
          'green-dark': '#365546',
          ivory: '#F6F4EE',
          white: '#FFFFFF',
          charcoal: '#292D2F',
          gold: '#B69A68',
          border: '#E8E7E1',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['DM Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
