import { nextui } from "@nextui-org/react";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: "#001e3c",
          navy: "#003b6f",
          primary: "#006fee",
          teal: "#00b8a9",
          gray: "#64748b",
        }
      }
    },
  },
  darkMode: "class",
  plugins: [nextui({
    themes: {
      light: {
        colors: {
          primary: {
            DEFAULT: "#003b6f",
            foreground: "#ffffff",
          },
          focus: "#00b8a9",
        }
      }
    }
  })],
};