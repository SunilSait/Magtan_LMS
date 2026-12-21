import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { demo } from "./dev/server.ts";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  return {
    cacheDir: mode === "e2e" ? "node_modules/.vite-e2e" : "node_modules/.vite",
    plugins: [
      react(),
      tailwindcss(),
      !env.VITE_SUPABASE_URL && !env.VITE_SUPABASE_PUBLISHABLE_KEY && demo(),
    ],
    server: { port: 3000, watch: { ignored: ["**/.demo/**"] } },
    build: { chunkSizeWarningLimit: 650 },
  };
});
