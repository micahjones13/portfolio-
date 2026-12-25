/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Brand colours: identical in both themes.
        ink: token("ink"),
        bone: token("bone"),
        signal: token("signal"),
        violet: token("violet"),
        // Semantic colours: values swap with the theme (see index.css).
        page: token("page"),
        raised: token("raised"),
        fg: token("fg"),
        muted: token("muted"),
        line: token("line"),
        accent: token("accent"),
      },
      fontFamily: {
        sans: ['"Archivo Variable"', "Archivo", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
