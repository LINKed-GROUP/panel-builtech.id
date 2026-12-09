import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Staging: frontend on 30013, Go API on 30012 (see .port_registry.json).
const API_TARGET = process.env.VITE_API_TARGET ?? "http://127.0.0.1:30012";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  server: {
    host: "0.0.0.0",
    port: 30013,
    strictPort: true,
    proxy: { "/api": { target: API_TARGET, changeOrigin: true } },
  },
  preview: {
    host: "0.0.0.0",
    port: 30013,
    strictPort: true,
    proxy: { "/api": { target: API_TARGET, changeOrigin: true } },
  },
});
