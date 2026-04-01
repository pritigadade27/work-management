/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./html/**/*.ejs",
    "./public/nav/**/*.ejs",
    "./public/js/**/*.js"
  ],
  safelist: [
    // Opacity modifiers
    { pattern: /bg-(indigo|emerald|rose|violet|amber|slate|pink|teal|sky)-(50|100|200|300|400|500|600|700)(\/[0-9]+)?/ },
    { pattern: /text-(indigo|emerald|rose|violet|amber|slate|pink|teal|sky)-(50|100|200|300|400|500|600|700)/ },
    { pattern: /border-(indigo|emerald|rose|violet|amber|slate|pink|teal|sky)-(50|100|200|300|400|500)/ },
    { pattern: /ring-(indigo|emerald|rose|violet|amber|slate|pink|teal|sky)-(50|100|200|300)/ },
    { pattern: /shadow-(indigo|emerald|rose|violet|amber|slate|pink|teal|sky)-(50|100|200)/ },
    { pattern: /from-(indigo|emerald|violet|teal)-(300|400|500)/ },
    { pattern: /to-(indigo|emerald|violet|teal)-(300|400|500)/ },
    { pattern: /hover:(from|to|bg|text|border)-(indigo|emerald|rose|violet|amber|slate|pink|teal)-(400|500|600)/ },
    // Utility classes used dynamically
    'bg-indigo-50/20', 'bg-indigo-50/30', 'bg-emerald-50/20', 'bg-emerald-50/30',
    'bg-indigo-100/50', 'bg-rose-100/50', 'bg-rose-50/50', 'bg-rose-50/30',
    'focus:ring-indigo-50', 'focus:ring-emerald-50', 'focus:ring-violet-50',
    'focus:border-indigo-300', 'focus:border-emerald-300', 'focus:border-violet-300',
    'group-hover:text-indigo-600', 'group-hover:text-emerald-600', 'group-hover:text-rose-500',
    'group-hover:opacity-100', 'group-hover:translate-y-0', 'group-hover:translate-x-0',
    'group-hover:scale-105', 'group-hover:scale-110', 'group-hover:translate-x-1',
    'group-hover:-translate-y-1', 'group-hover:-translate-x-1',
    'group-focus-within:text-indigo-500', 'group-focus-within:text-emerald-500',
    'active:scale-95', 'active:scale-[0.98]',
    'bg-gradient-to-r', 'from-indigo-400', 'to-violet-400', 'from-indigo-500', 'to-violet-500',
    'from-emerald-400', 'to-teal-400', 'from-emerald-500', 'to-teal-500',
    'from-violet-400', 'to-indigo-400', 'from-violet-500', 'to-indigo-500',
    'shadow-xl', 'shadow-2xl', 'shadow-lg', 'shadow-sm',
    'backdrop-blur-md', 'backdrop-blur-xl', 'backdrop-blur-2xl', 'backdrop-blur-sm',
    'rounded-[2rem]', 'rounded-[2.5rem]', 'rounded-[3rem]',
    'translate-x-2', '-translate-x-full', 'translate-y-2',
    'ring-1', 'ring-rose-200', 'ring-indigo-100', 'ring-emerald-100', 'ring-slate-100',
    'h-px', 'w-px', 'line-clamp-1',
    'fade-in', 'animate-blob', 'animation-delay-2000', 'animation-delay-4000'
  ],
  theme: {
    extend: {
      colors: {
        pastel: {
          lavender: "#F3F3FF",
          pink: "#FFF0F5",
          mint: "#F5FFFA",
          blue: "#F0F8FF",
          beige: "#F5F5DC",
          "lavender-dark": "#E6E6FA",
          "pink-dark": "#FFE4E1",
          "mint-dark": "#E0FFF0",
          "blue-dark": "#E6F3FF"
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
