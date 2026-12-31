/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        
        // Semantic Theme Colors
        theme: {
          bg: {
            primary: "hsl(var(--bg-primary))",
            secondary: "hsl(var(--bg-secondary))",
            tertiary: "hsl(var(--bg-tertiary))",
            elevated: "hsl(var(--bg-elevated))",
            overlay: "hsl(var(--bg-overlay))",
            inverted: "hsl(var(--bg-inverted))",
          },
          text: {
            primary: "hsl(var(--text-primary))",
            secondary: "hsl(var(--text-secondary))",
            muted: "hsl(var(--text-muted))",
            disabled: "hsl(var(--text-disabled))",
            inverted: "hsl(var(--text-inverted))",
            "inverted-muted": "hsl(var(--text-inverted-muted))",
          },
          border: {
            primary: "hsl(var(--border-primary))",
            subtle: "hsl(var(--border-subtle))",
          },
          accent: {
            blue: "hsl(var(--accent-blue))",
            red: "hsl(var(--accent-red))",
          }
        },

        blue: {
          50: "#DFDFF0",
          75: "#dfdff2",
          100: "#F0F2FA",
          200: "#010101",
          300: "#4FB7DD",
        },

        violet: {
          300: "#5724ff",
        },

        yellow: {
          100: "#8e983f",
          300: "#edff66",
        },
      },

      keyframes: {
        novaEnter: {
          "0%": { transform: "translateY(200px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },

      animation: {
        novaEnter: "novaEnter 1.5s cubic-bezier(.22,1,.36,1) forwards",
      },

      fontFamily: {
        zentry: ["zentry", "sans-serif"],
        general: ["general", "sans-serif"],
        boldContent: ["boldContent", "sans-serif"],
        "circular-web": ["circular-web", "sans-serif"],
        "robert-medium": ["robert-medium", "sans-serif"],
        "robert-regular": ["robert-regular", "sans-serif"],
        Logo: ["Logo", "sans-serif"],
        head: ["head", "sans-serif"],
        poppins: ["Poppins", "sans-serif"],
        display: ['"Plus Jakarta Sans"', '"Geist Variable"', "sans-serif"],
        editorial: ['"Instrument Serif"', "Georgia", "serif"],
        wordmark: ['"Playfair Display"', "Georgia", "serif"],
        tech: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },


  safelist: [
    // Bot component dynamic classes — must be safelisted for Tailwind JIT
    "bg-white/8",
    "bg-white/[0.06]",
    "bg-white/[0.08]",
    "border-white/15",
    "border-white/[0.12]",
    "border-white/[0.09]",
    "border-white/[0.08]",
    "border-white/[0.10]",
    "backdrop-blur-xl",
    "backdrop-blur-sm",
    "border-white/20",
    "text-white",
    "from-white",
    "to-zinc-400",
    "z-[9999]",
    "z-[9998]",
    "rounded-br-sm",
    "rounded-bl-sm",
  ],

  plugins: [
    require("daisyui"),
    require("tailwind-scrollbar"),
    require("@tailwindcss/typography"),
  ],
}