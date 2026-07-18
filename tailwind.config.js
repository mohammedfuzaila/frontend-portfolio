/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Fira Code"', '"JetBrains Mono"', 'Consolas', 'monospace'],
        display: ['"Fira Code"', '"JetBrains Mono"', 'Consolas', 'monospace'],
        mono: ['"Fira Code"', '"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      colors: {
        primary: {
          50: '#e8f4ff',
          100: '#d0e9ff',
          200: '#a3d3ff',
          300: '#63b8ff',
          400: '#2da8f5',
          500: '#0090e0', // main blue
          600: '#0072b8',
          700: '#005490',
          800: '#003a68',
          900: '#002040',
          950: '#000f22',
        },
        accent: {
          50: '#f3eeff',
          100: '#e8deff',
          200: '#d0beff',
          300: '#b08fff',
          400: '#9060f0',
          500: '#7c3aed', // violet
          600: '#6420d0',
          700: '#4e18a8',
          800: '#371280',
          900: '#220c58',
          950: '#120630',
        },
        teal: {
          50: '#e0fbff',
          100: '#b8f5ff',
          200: '#7aedfc',
          300: '#38e0f8',
          400: '#06cfe0',
          500: '#06b6d4', // teal/cyan
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
          950: '#0c3445',
        },
        slate: {
          850: '#1a2035',
          950: '#09090e',
        },
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(135deg, #0a0f1e 0%, #0d1528 50%, #0f0a22 100%)',
        'gradient-card': 'linear-gradient(145deg, rgba(15,20,40,0.8), rgba(10,12,28,0.6))',
        'gradient-primary': 'linear-gradient(135deg, #63b8ff 0%, #0090e0 100%)',
        'gradient-accent': 'linear-gradient(135deg, #9060f0 0%, #7c3aed 100%)',
        'gradient-teal': 'linear-gradient(135deg, #38e0f8 0%, #06b6d4 100%)',
        'gradient-glow': 'radial-gradient(circle at center, rgba(0, 144, 224, 0.12) 0%, transparent 70%)',
        'gradient-glow-violet': 'radial-gradient(circle at center, rgba(124, 58, 237, 0.12) 0%, transparent 70%)',
      },
      boxShadow: {
        'glass': '0 0 0 1px rgba(255,255,255,0.05)',
        'glass-lg': '0 0 0 1px rgba(255,255,255,0.1), 0 10px 40px rgba(0,0,0,0.5)',
        'glow': '0 0 30px rgba(0, 144, 224, 0.25)',
        'glow-accent': '0 0 30px rgba(124, 58, 237, 0.25)',
        'glow-teal': '0 0 30px rgba(6, 182, 212, 0.25)',
        'card': '0 0 0 1px rgba(255,255,255,0.05)',
        'card-hover': '0 0 0 1px rgba(255,255,255,0.1), 0 10px 40px rgba(0,0,0,0.4)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
        'gradient': 'gradient 8s ease infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '100': '25rem',
        '112': '28rem',
        '128': '32rem',
      },
    },
  },
  plugins: [],
}
