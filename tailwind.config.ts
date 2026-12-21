import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,md,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#070709',
        obsidian: '#070709',
        basalt: '#09090c',
        coal: '#0e0e10',
        charcoal: '#16171a',
        gunmetal: '#2a2c31',
        steel: '#8b8f96',
        bone: '#ece9e4',
        copper: {
          DEFAULT: '#b08d57',
          bright: '#d2b07c',
          dim: '#7b6140',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'Haettenschweiler', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        editorial: ['var(--font-serif)', 'Cormorant Garamond', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        editorial: '0.22em',
      },
      screens: {
        '3xl': '1920px',
        '4k': '2560px',
      },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
