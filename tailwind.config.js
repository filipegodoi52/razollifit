/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        lime: {
          400: '#C6FF00',
          500: '#B5FF00',
          600: '#96E600',
          700: '#7BC600'
        },
        gymDark: '#0A0A0B',
        gymGray: {
          900: '#111111',
          800: '#1A1A1B',
          700: '#252527',
          600: '#2F2F31',
          500: '#3A3A3C'
        },
        accent: {
          purple: '#8B5CF6',
          blue: '#3B82F6',
          pink: '#EC4899'
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gym-gradient': 'linear-gradient(135deg, #0A0A0B 0%, #1A1A1B 50%, #252527 100%)',
        'lime-gradient': 'linear-gradient(135deg, #C6FF00 0%, #B5FF00 50%, #96E600 100%)',
        'card-gradient': 'linear-gradient(145deg, #1A1A1B 0%, #252527 100%)'
      },
      boxShadow: {
        'glow': '0 0 20px rgba(181, 255, 0, 0.3)',
        'glow-lg': '0 0 40px rgba(181, 255, 0, 0.4)',
        'card': '0 8px 32px rgba(0, 0, 0, 0.3)',
        'card-hover': '0 12px 48px rgba(0, 0, 0, 0.4)',
        'inner-glow': 'inset 0 1px 0 rgba(255, 255, 255, 0.1)'
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.3s ease-out',
        'slide-down': 'slide-down 0.3s ease-out',
        'fade-in': 'fade-in 0.5s ease-out',
        'bounce-soft': 'bounce-soft 1s ease-in-out infinite',
        'gradient-x': 'gradient-x 15s ease infinite',
        'float': 'float 6s ease-in-out infinite'
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { 
            boxShadow: '0 0 20px rgba(181, 255, 0, 0.3)' 
          },
          '50%': { 
            boxShadow: '0 0 40px rgba(181, 255, 0, 0.6)' 
          }
        },
        'slide-up': {
          '0%': { 
            transform: 'translateY(10px)', 
            opacity: '0' 
          },
          '100%': { 
            transform: 'translateY(0)', 
            opacity: '1' 
          }
        },
        'slide-down': {
          '0%': { 
            transform: 'translateY(-10px)', 
            opacity: '0' 
          },
          '100%': { 
            transform: 'translateY(0)', 
            opacity: '1' 
          }
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        'bounce-soft': {
          '0%, 100%': { transform: 'translateY(-5%)' },
          '50%': { transform: 'translateY(0)' }
        },
        'gradient-x': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          }
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' }
        }
      },
      fontFamily: {
        'display': ['Inter', 'system-ui', 'sans-serif'],
        'body': ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
