/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./**/*.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#E8F5E9", 100: "#C8E6C9", 200: "#A5D6A7", 300: "#81C784",
          400: "#66BB6A", 500: "#008751", 600: "#007A48", 700: "#006D3F",
          800: "#005B34", 900: "#004A2A"
        }
      }
    }
  },
  plugins: []
};
