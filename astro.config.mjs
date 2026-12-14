import { defineConfig } from "astro/config";
import node from "@astrojs/node";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  devToolbar: { enabled: false },
  // Keep every script in its own file so the CSP can stay at script-src 'self'.
  vite: { build: { assetsInlineLimit: 0 } },
});
