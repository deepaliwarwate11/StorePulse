/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#4E1220', // Deep Bordeaux / Wine (primary dark brand tone)
        wine: '#6B1D2F', // Rich Maroon / Wine
        primary: '#7C1D36', // Bold Wine Crimson CTA
        'primary-hover': '#5E1327',
        roseaccent: '#A63450', // Fresh Berry Rose highlight
        surface: '#FFFDF9', // Warm Porcelain surface
        canvas: '#FAF6F0', // Warm Beige background
        sand: '#F3EBE0', // Soft Sand / Cream secondary surface
        ink: '#241418', // Deep Espresso-Plum text
        muted: '#6E5A5F', // Warm Taupe secondary text
        border: '#E6DCD0', // Warm Beige hairline border
        star: '#D97706', // Warm Gold rating star
        success: '#15803D', // Botanical Green
        danger: '#B91C1C', // Deep Crimson
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
