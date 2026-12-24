import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        socal: {
          night: "#0B1636", // header, footer, top of the sky
          blue: "#1A56DB",
          navy: "#1442AE", // blue, pressed
          bib: "#FFD43B", // training-bib yellow: open spots and the main action on dark
          turf: "#1F9150",
          turfdeep: "#15703C",
          red: "#D21F3C", // destructive actions and unread counts
          ink: "#0B1636",
          slate: "#4A5878", // secondary text
          line: "#DCE4F1", // borders
          mist: "#F3F5F8", // quiet panels
        },
      },
      fontFamily: {
        sans: ["var(--font-franklin)", "Arial", "sans-serif"],
        display: ["var(--font-franklin)", "Arial", "sans-serif"],
      },
      fontSize: {
        hero: ["clamp(2.625rem, 6.1vw, 5.5rem)", { lineHeight: "0.97", letterSpacing: "-0.045em" }],
        title: ["clamp(1.875rem, 3.5vw, 3rem)", { lineHeight: "1.04", letterSpacing: "-0.035em" }],
        heading: ["clamp(1.375rem, 2vw, 1.75rem)", { lineHeight: "1.12", letterSpacing: "-0.025em" }],
        subheading: ["1.1875rem", { lineHeight: "1.2", letterSpacing: "-0.015em" }],
      },
      boxShadow: {
        card: "0 0 0 1px #DCE4F1",
        lift: "0 0 0 1px #DCE4F1, 0 6px 16px -6px rgb(11 22 54 / 0.18)",
      },
      borderRadius: { lg: "0.3125rem", xl: "0.375rem", "2xl": "0.5rem", "3xl": "0.5rem" },
      maxWidth: { page: "76rem" },
    },
  },
  plugins: [],
};
export default config;
