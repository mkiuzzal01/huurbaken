import type { Config } from 'tailwindcss';

const config: Config = {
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
};

export default config;
