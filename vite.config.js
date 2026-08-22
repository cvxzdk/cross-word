import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  root: "client",
  plugins: [react()],
  server: { port: 5173, proxy: { "/api": "http://localhost:3001" } },
  build: { outDir: resolve(__dirname, "dist"), emptyOutDir: true }
});
