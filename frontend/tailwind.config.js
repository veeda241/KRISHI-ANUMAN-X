/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                "primary": "#059669",
                "background-light": "#f4f7f4",
                "background-dark": "#0c1a12",
                "warning": "#d97706",
                "danger": "#e11d48",
            },
            fontFamily: {
                "sans": ["DM Sans", "system-ui", "sans-serif"],
                "display": ["Fraunces", "Georgia", "serif"],
            },
            borderRadius: {
                "DEFAULT": "0.25rem",
                "lg": "0.5rem",
                "xl": "0.75rem",
                "full": "9999px",
            },
        },
    },
    plugins: [],
}
