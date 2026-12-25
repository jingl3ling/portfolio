import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // the same "@/..." import shortcut that tsconfig.json sets up for the site
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    environment: "jsdom", // a pretend browser, so components have a page to render into
    setupFiles: ["./vitest.setup.ts"],
  },
});
