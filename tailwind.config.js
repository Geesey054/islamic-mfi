/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./pages/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './app/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#EEEDFE', 100: '#CECBF6', 200: '#AFA9EC',
          300: '#8F83E2', 400: '#7F77DD', 500: '#6B5FD3',
          600: '#534AB7', 700: '#3C3489', 800: '#26215C', 900: '#1E1B4B',
        },
        surface: { 1: '#FFFFFF', 2: '#F8F9FC', 3: '#F1F3F9', 4: '#E8EBF4' },
        ink:    { 1: '#0D0F1A', 2: '#3A3D52', 3: '#6B6F85', 4: '#9DA1B4' },
        border: { 1: '#E2E5F0', 2: '#C8CCDE', 3: '#A8ADCA' },
        ok:     { bg: '#EAF3DE', text: '#27500A', border: '#C0DD97' },
        warn:   { bg: '#FAEEDA', text: '#633806', border: '#FAC775' },
        err:    { bg: '#FCEBEB', text: '#501313', border: '#F7C1C1' },
        info:   { bg: '#E6F1FB', text: '#0C447C', border: '#B5D4F4' },
      },
      fontFamily: { sans: ['Inter var', 'Inter', 'system-ui', 'sans-serif'] },
      borderRadius: { DEFAULT: '8px', md: '10px', lg: '14px', xl: '18px', '2xl': '24px' },
      boxShadow: {
        xs:  '0 1px 2px rgba(13,15,26,0.04)',
        sm:  '0 2px 8px rgba(13,15,26,0.06)',
        md:  '0 4px 16px rgba(13,15,26,0.08)',
        lg:  '0 8px 32px rgba(13,15,26,0.10)',
        xl:  '0 20px 60px rgba(13,15,26,0.14)',
        glow:'0 0 0 3px rgba(83,74,183,0.20)',
      },
    },
  },
  plugins: [],
};
