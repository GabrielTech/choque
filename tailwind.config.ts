import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        fundo: "#06080e",
        painel: "#0c1220",
        painel2: "#101a2e",
        borda: "#1c2a44",
        azul: "#12305f",
        destaque: "#c8102e",
        destaque2: "#e11d3f",
      },
    },
  },
  plugins: [],
};
export default config;
