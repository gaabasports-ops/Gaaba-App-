import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // 70% — black & charcoal foundation
        ink: {
          DEFAULT: '#0A0A0B',
          900: '#0A0A0B',
          800: '#121214',
          700: '#1A1A1D',
          600: '#242428',
          500: '#2E2E33',
          400: '#3D3D44',
          300: '#5A5A62',
        },
        // 20% — off-white content areas
        bone: {
          DEFAULT: '#F3F0E8',
          50: '#FAF8F3',
          100: '#F3F0E8',
          200: '#E7E2D7',
          300: '#D6D0C2',
          400: '#B5AE9F',
          500: '#8C877C',
        },
        // 10% — red accent only
        blood: {
          DEFAULT: '#E10600',
          50: '#FDECEB',
          100: '#FBD0CD',
          500: '#E10600',
          600: '#C00500',
          700: '#9C0400',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'Arial Narrow', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      letterSpacing: {
        eyebrow: '0.22em',
        tightest: '-0.03em',
      },
      boxShadow: {
        card: '0 20px 40px -24px rgba(0, 0, 0, 0.55)',
        glow: '0 0 0 1px rgba(225, 6, 0, 0.35), 0 12px 30px -12px rgba(225, 6, 0, 0.45)',
      },
      maxWidth: {
        shell: '1440px',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-dot': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.45', transform: 'scale(1.35)' },
        },
      },
      animation: {
        marquee: 'marquee 32s linear infinite',
        'fade-up': 'fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        'pulse-dot': 'pulse-dot 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
