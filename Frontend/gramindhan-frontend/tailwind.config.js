/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2D6A4F',          
        primaryLight: '#52B788',      
        accent: '#F4A261',            
        accentLight: '#FFD166',       
        background: '#FFFBF2',        
        surface: '#FFFFFF',
        textPrimary: '#1A1A2E',       
        textSecondary: '#5C5C7A',
        success: '#52B788',
        warning: '#F4A261',
        error: '#E63946',
        dicgcBadge: '#003566',        
      },
      fontFamily: {
        body: ['"Noto Sans"', '"Noto Sans Devanagari"', 'sans-serif'],
        heading: ['"Noto Serif Devanagari"', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      screens: {
        'sm': '320px',   
        'md': '640px',   
        'lg': '768px',   
        'xl': '1024px',  
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out forwards',
      },
    },
  },
  plugins: [],
}
