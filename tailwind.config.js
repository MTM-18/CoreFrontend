/** @type {import('tailwindcss').Config} */
export default {
    darkMode: "class",
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],

    theme: {
        extend: {
            colors: {
                c: {
                    bg: "rgb(var(--c-bg) / <alpha-value>)",
                    surface: "rgb(var(--c-surface) / <alpha-value>)",
                    card: "rgb(var(--c-card) / <alpha-value>)",
                    ink: "rgb(var(--c-ink) / <alpha-value>)",
                    muted: "rgb(var(--c-muted) / <alpha-value>)",
                    line: "rgb(var(--c-line) / <alpha-value>)",
                    purple: "rgb(var(--c-purple) / <alpha-value>)",
                    orange: "rgb(var(--c-orange) / <alpha-value>)",
                    peach: "rgb(var(--c-peach) / <alpha-value>)",
                    band: "rgb(var(--c-band) / <alpha-value>)",
                },
                core: {
                    /* -----------------------------------------------------
                       BRAND COLORS
                    ----------------------------------------------------- */
                    brand: "#6F2B90",
                    brandLight: "#A46BC4",
                    brandDark: "#4E1A67",

                    accent: "#F36F21",
                    accentDark: "#C9561A",

                    /* -----------------------------------------------------
                       LIGHT MODE SURFACES
                    ----------------------------------------------------- */
                    lightBg: "#FFFFFF",
                    lightSurface: "#F7F7F7",
                    lightBorder: "#E5E5E5",
                    lightCard: "#FFFFFF",

                    /* -----------------------------------------------------
                       DARK MODE SURFACES
                    ----------------------------------------------------- */
                    darkBg: "#150A1D",
                    darkSurface: "#1C0E26",
                    darkBorder: "#3A2547",
                    darkCard: "#22122D",

                    /* -----------------------------------------------------
                       TEXT COLORS
                    ----------------------------------------------------- */
                    textDark: "#000000",
                    textLight: "#FFFFFF",
                    textMuted: "#808284",
                    textAccent: "#F36F21"
                },
            },

            /* ---------------------------------------------------------
               RADIUS (for cards, buttons, modals)
            --------------------------------------------------------- */
            fontFamily: {
                display: ["Montserrat", "Almarai", "system-ui", "sans-serif"],
                body: ["Montserrat", "Almarai", "system-ui", "sans-serif"],
            },
            transitionTimingFunction: {
                expo: "cubic-bezier(0.16, 1, 0.3, 1)",
            },
            borderRadius: {
                card: "16px",
                button: "8px",
                footer: "48px",
            },

            /* ---------------------------------------------------------
               SHADOWS
            --------------------------------------------------------- */
            boxShadow: {
                card: "0 4px 25px rgba(0,0,0,0.08)",
            },
        },
    },

    plugins: [],
};
