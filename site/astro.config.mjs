import { defineConfig } from "astro/config";

// The landing page: fully static, built from the same components as the app.
export default defineConfig({
  // Set SITE_URL to the real domain when deploying: canonical links and previews need it.
  site: process.env.SITE_URL || "http://localhost:4392",
  devToolbar: { enabled: false },
  vite: {
    build: { assetsInlineLimit: 0 },
    server: { fs: { allow: [".."] } },
  },
});
