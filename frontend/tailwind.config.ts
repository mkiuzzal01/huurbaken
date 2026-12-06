import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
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
        background: '#F6F4EE',
        foreground: '#292D2F',
        primary: {
          DEFAULT: '#193747',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#456B58',
          foreground: '#FFFFFF',
        },
        muted: {
          DEFAULT: '#ECE9E0',
          foreground: '#5A6065',
        },
        accent: {
          DEFAULT: '#B69A68',
          foreground: '#193747',
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#292D2F',
        },
        border: '#E8E7E1',
        input: '#E8E7E1',
        ring: '#193747',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg: '0.5rem',
        md: '0.375rem',
        sm: '0.25rem',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
