import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#E85D3F", dark: "#B8431F", light: "#FDE9E2", navy: "#1F2430" },
      },
    },
  },
  plugins: [],
};
export default config;
