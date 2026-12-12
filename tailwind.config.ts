import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/sections/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "machines-stage": "var(--machines-stage)",
        "machines-ink": "var(--machines-ink)",
        "machines-mute": "var(--machines-mute)",
        "machines-line": "var(--machines-line)",
        "machines-rubric": "var(--machines-rubric)",
        "machines-ember": "var(--machines-ember)",
      },
      fontFamily: {
        "machines-display": [
          "Satoshi",
          "Plus Jakarta Sans",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        "machines-sans": ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        "machines-fell": ["Instrument Serif", "IM Fell English", "Georgia", "serif"],
        "machines-mono": [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      fontSize: {
        "machines-tag": [
          "10.5px",
          { lineHeight: "1.2", letterSpacing: "0.14em" },
        ],
      },
    },
  },
  plugins: [],
};

export default config;
