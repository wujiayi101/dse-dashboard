import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" -> relative asset paths so it works on Cloudflare Pages root
// and any subpath without rebuilding.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
