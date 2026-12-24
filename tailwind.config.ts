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
          mist: "#F1F5FB", // page background
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Arial Narrow", "sans-serif"],
      },
      fontSize: {
        hero: ["clamp(3.5rem, 7.4vw, 7rem)", { lineHeight: "0.9", letterSpacing: "-0.02em" }],
        title: ["clamp(2.75rem, 5vw, 4.25rem)", { lineHeight: "0.92", letterSpacing: "-0.015em" }],
        heading: ["clamp(2rem, 3vw, 2.625rem)", { lineHeight: "0.98", letterSpacing: "-0.01em" }],
        subheading: ["1.625rem", { lineHeight: "1.05", letterSpacing: "-0.005em" }],
      },
      boxShadow: {
        card: "0 1px 2px rgb(11 22 54 / 0.06), 0 8px 24px -8px rgb(11 22 54 / 0.14)",
        lift: "0 2px 4px rgb(11 22 54 / 0.08), 0 22px 44px -14px rgb(11 22 54 / 0.30)",
      },
      maxWidth: { page: "76rem" },
    },
  },
  plugins: [],
};
export default config;
