/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#DD2E3B",
        secondary: "#FAFAFA",
        accentYellow: "#FFF7C2",
        accentBlue: "#B3E5FC"
      },
      fontFamily: {
        work: ["Work Sans", "sans-serif"]
      },
      boxShadow: {
        soft: "0 10px 20px rgba(0,0,0,0.08)",
        puffy: "0 8px 0 #00000010"
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem'
      }
    }
  },
  darkMode: 'class',
  plugins: []
};

