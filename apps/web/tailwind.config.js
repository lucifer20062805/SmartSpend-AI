/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#030712', // deep slate-950
          card: 'rgba(17, 24, 39, 0.7)', // translucent dark
          primary: '#4f46e5', // indigo-600
          secondary: '#10b981', // emerald-500
          accent: '#ec4899', // pink-500
          warning: '#f59e0b', // amber-500
          border: 'rgba(255, 255, 255, 0.08)'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif']
      },
      backdropBlur: {
        xs: '2px',
        md: '12px',
        xl: '24px'
      },
      boxShadow: {
        'glow-primary': '0 0 15px rgba(79, 70, 229, 0.3)',
        'glow-secondary': '0 0 15px rgba(16, 185, 129, 0.3)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
      }
    }
  },
  plugins: []
}
