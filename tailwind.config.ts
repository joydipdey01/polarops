import type { Config } from 'tailwindcss';

const v = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        surface: v('surface'),
        surface2: v('surface2'),
        ink: v('ink'),
        muted: v('muted'),
        line: v('line'),
        primary: v('primary'),
        'primary-fg': v('primary-fg'),
        'primary-soft': v('primary-soft'),
        accent: v('accent'),
        'accent-soft': v('accent-soft'),
        success: v('success'),
        warn: v('warn'),
        danger: v('danger'),
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'var(--font-bn)', 'var(--font-hi)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-bn)', 'var(--font-hi)', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgb(var(--c-shadow) / 0.06), 0 8px 24px -12px rgb(var(--c-shadow) / 0.18)',
        lift: '0 2px 4px rgb(var(--c-shadow) / 0.08), 0 20px 40px -20px rgb(var(--c-shadow) / 0.35)',
      },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'none' } },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'pop-in': { '0%': { opacity: '0', transform: 'translateY(12px) scale(.97)' }, '100%': { opacity: '1', transform: 'none' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        dash: { to: { strokeDashoffset: '-48' } },
        ping2: { '0%': { transform: 'scale(1)', opacity: '.5' }, '100%': { transform: 'scale(2.4)', opacity: '0' } },
        dots: { '0%,80%,100%': { opacity: '.25' }, '40%': { opacity: '1' } },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fade-in .4s ease both',
        'pop-in': 'pop-in .28s cubic-bezier(.2,.8,.2,1) both',
        float: 'float 7s ease-in-out infinite',
        dash: 'dash 2.4s linear infinite',
        ping2: 'ping2 2.4s cubic-bezier(0,0,.2,1) infinite',
        dots: 'dots 1.2s infinite ease-in-out',
      },
    },
  },
  plugins: [],
};

export default config;
