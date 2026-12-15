import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const alternates = `
    <xhtml:link rel="alternate" hreflang="en" href="${url("/")}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${url("/es/")}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${url("/")}"/>`;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  ${["/", "/es/"].map((path) => `<url>\n    <loc>${url(path)}</loc>${alternates}\n  </url>`).join("\n  ")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
