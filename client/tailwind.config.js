/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        sand: {
          50: '#061A1B',   // Deep abyssal cyan-teal canvas (matches screenshot)
          100: '#092022',  // Sidebar / secondary dark teal panel
          200: '#1B4141',  // Crisp subtle cyan-teal border
          300: '#275958',  // Stronger hover / scrollbar border
        },
        surface: {
          DEFAULT: '#0E2627',   // Primary card surface
          hover: '#133334',     // Hover card surface
          elevated: '#112D2E',  // Elevated modal / bubble surface
        },
        ink: {
          900: '#EBF7F6',  // Crisp bright mint-white text
          700: '#C0DFDC',  // Secondary readable text
          600: '#9BC1BE',
          500: '#76A09C',  // Muted body text
          400: '#4F7774',  // Subtle labels
        },
        teal: {
          50: '#0D3332',   // Subtle teal tint chip
          100: '#144B48',
          600: '#18B29F',  // Bright signature teal-emerald (active nav/CTA)
          700: '#16A08F',  // Primary button accent (matches screenshot)
          800: '#128475',  // Deep hover state
          900: '#B5F3EB',  // Soft bright teal pill text
        },
        coral: {
          50: '#0E3331',
          100: '#164A47',
          500: '#18B29F',  // Unified glowing teal-green voice CTA
          600: '#129080',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 18px rgba(0, 10, 12, 0.42)',
        card: '0 10px 38px rgba(0, 10, 12, 0.5)',
        float: '0 18px 50px rgba(0, 10, 12, 0.7)',
        glow: '0 0 0 1px rgba(24, 178, 159, 0.35), 0 8px 24px rgba(22, 160, 143, 0.28)',
      },
    },
  },
  plugins: [],
};
