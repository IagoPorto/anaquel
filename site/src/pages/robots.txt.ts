import type { APIRoute } from "astro";

// Everyone is welcome, search engines and AI agents alike. Agents: start at /llms.txt.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", site).href}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
