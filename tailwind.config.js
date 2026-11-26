/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                integrado: {
                    black: "#161616",
                    deep: "#220A44",
                    dark: "#400072",
                    primary: "#4B0E8F",
                    vibrant: "#5912AC",
                    "lilac-intense": "#9768F2",
                    "lilac-light": "#E0D3FF",
                    lavender: "#EDE4FF",
                    white: "#FFFFFF",
                },
            },
            fontFamily: {
                sans: ["Plus Jakarta Sans", "sans-serif"],
            },
        },
    },
    plugins: [],
};