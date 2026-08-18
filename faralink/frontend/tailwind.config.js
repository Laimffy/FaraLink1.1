/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Faralink design tokens — deep pine field-hardware dashboard.
        pine: {
          950: "#0B1811", // deepest background
          900: "#10231A", // base background
          800: "#16301F", // surface / cards
          700: "#1F4029", // elevated surface / hover
          600: "#2C5837", // borders
        },
        signal: {
          DEFAULT: "#6BCB3A", // primary leaf-circuit accent (buttons, active states)
          dim: "#4E9A2B",
        },
        amber: {
          DEFAULT: "#FFB020", // warning
        },
        alert: {
          DEFAULT: "#FF5A4E", // critical
        },
        mist: {
          DEFAULT: "#8FD9C4", // secondary data / humidity accent
        },
        clay: {
          DEFAULT: "#B9895B", // soil / nutrient accent
        },
        parchment: "#F4F7F2", // primary text on dark
        parchmentdim: "#B8C4BC", // secondary text on dark
      },
      fontFamily: {
        display: ["'Space Grotesk'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
        data: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(107,203,58,0.08), 0 8px 24px -8px rgba(0,0,0,0.5)",
      },
      minHeight: {
        touch: "56px",
      },
      keyframes: {
        pulseTrace: {
          "0%, 100%": { strokeDashoffset: "0" },
          "50%": { strokeDashoffset: "24" },
        },
        riseIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        trace: "pulseTrace 2.4s linear infinite",
        "rise-in": "riseIn 0.35s ease-out both",
      },
    },
  },
  plugins: [],
};
