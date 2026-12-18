/** @type {import('tailwindcss').Config} */
const mix = (variable) =>
  `color-mix(in srgb, var(${variable}) calc(<alpha-value> * 100%), transparent)`;

module.exports = {
  darkMode: ["class"],
  future: { hoverOnlyWhenSupported: true },
  content: ["./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: [
          "var(--font-display)",
          "var(--font-sans)",
          "system-ui",
          "sans-serif",
        ],
      },
      colors: {
        bg: mix("--bg"),
        fg: mix("--fg"),
        panel: "var(--panel)",
        field: "var(--field)",
        hover: "var(--hover)",
        photo: "var(--photo)",
        glass: "var(--glass)",
        scrim: "var(--scrim)",
        line: "var(--line)",
        "line-soft": "var(--line-soft)",
        card: "var(--card)",
        ring: "var(--ring)",
        skel: "var(--skel)",
        muted: "var(--muted)",
        goltex: {
          celeste: "#24B3F0",
          celesteDeep: "#0077C2",
          celesteSoft: "#E0F4FD",
          blue: "#008CD6",
          blueDark: "#0064A6",
          ink: "#0B0D11",
          surface: "#FAFAFB",
          studio: "#F3F5F8",
          success: "#0E9F6E",
        },
        err: {
          bg: "var(--err-bg)",
          fg: "var(--err-fg)",
          line: "var(--err-line)",
        },
      },
      borderRadius: {
        pill: "999px",
        field: "8px",
        chip: "12px",
        toast: "14px",
        photo: "12px",
        "photo-lg": "16px",
        section: "12px",
      },
      fontSize: {
        13: ["13px", "1.45"],
      },
      boxShadow: {
        float: "var(--shadow-float)",
        lift: "var(--shadow-lift)",
        hero: "var(--shadow-hero)",
        "card-subtle": "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)",
        floating: "var(--shadow-floating)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
