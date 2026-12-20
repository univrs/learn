/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            colors: {
                red: { 300: "#A12C2C", 400: "#A12C2C", 500: "#A12C2C" },
                green: { 300: "#1E6B47", 400: "#1E6B47", 500: "#1E6B47" },
                yellow: { 300: "#8A5A00", 400: "#8A5A00", 500: "#8A5A00" },
                cyan: { 300: "#0B5563", 400: "#0B5563", 500: "#0B5563" },
                purple: { 300: "#34466B", 400: "#34466B", 500: "#34466B" },
                // Univrs Brand Colors - Now using CSS variables for theme switching
                univrs: {
                    // Primary (cyan/teal)
                    primary: {
                        300: "var(--glow-cyan)",
                        400: "var(--glow-cyan)",
                        500: "var(--glow-cyan)",
                    },
                    // Secondary (purple)
                    secondary: {
                        400: "var(--spore-purple)",
                        500: "var(--spore-purple)",
                    },
                    // Background colors
                    bg: {
                        primary: "var(--bg-primary)",
                        secondary: "var(--bg-secondary)",
                        tertiary: "var(--forest-floor)",
                        elevated: "var(--moss)",
                    },
                    // Text colors
                    text: {
                        primary: "var(--text-primary)",
                        secondary: "var(--text-secondary)",
                        muted: "var(--soft-gray)",
                    },
                },
            },
            fontFamily: {
                sans: ["Inter", "system-ui", "sans-serif"],
                mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
                display: ['"Cormorant Garamond"', "Georgia", "serif"],
            },
            typography: () => ({
                DEFAULT: {
                    css: {
                        color: "var(--text-primary)",
                        a: {
                            color: "var(--glow-cyan)",
                            "&:hover": {
                                color: "var(--glow-cyan)",
                                                            },
                        },
                        "h1, h2, h3": {
                            fontFamily: '"Cormorant Garamond", Georgia, serif',
                            color: "var(--navy)",
                            fontWeight: "600",
                        },
                        h4: {
                            fontFamily: '"Cormorant Garamond", Georgia, serif',
                            color: "var(--navy)",
                            fontWeight: "600",
                        },
                        code: {
                            color: "var(--spore-purple)",
                            backgroundColor: "var(--forest-floor)",
                            padding: "0.25rem 0.5rem",
                            borderRadius: "0.25rem",
                            fontWeight: "400",
                        },
                        "code::before": {
                            content: '""',
                        },
                        "code::after": {
                            content: '""',
                        },
                        pre: {
                            backgroundColor: "#0B1F44",
                            color: "#F8F7F2",
                            borderRadius: "0.5rem",
                            border: "1px solid #E6DFCB",
                        },
                        blockquote: {
                            borderLeftColor: "var(--glow-cyan)",
                            color: "var(--text-secondary)",
                        },
                    },
                },
            }),
            animation: {
                gradient: "gradient 8s ease infinite",
                float: "float 6s ease-in-out infinite",
                "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                "fade-up": "fade-up 1s ease-out",
            },
            keyframes: {
                gradient: {
                    "0%, 100%": { backgroundPosition: "0% 50%" },
                    "50%": { backgroundPosition: "100% 50%" },
                },
                float: {
                    "0%, 100%": { transform: "translateY(0px)" },
                    "50%": { transform: "translateY(-20px)" },
                },
                "fade-up": {
                    from: { opacity: "0", transform: "translateY(40px)" },
                    to: { opacity: "1", transform: "translateY(0)" },
                },
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "gradient-conic": "conic-gradient(var(--tw-gradient-stops))",
                "univrs-gradient": "none",
            },
            borderColor: {
                "white/5": "var(--border-subtle)",
                "white/10": "var(--border-subtle)",
            },
        },
    },
    plugins: [require("@tailwindcss/typography")],
};
