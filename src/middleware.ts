import { defineMiddleware } from "astro:middleware";
import { isAuthorized } from "./lib/auth";
import { config } from "./lib/config";

const headers: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
  "X-Frame-Options": "SAMEORIGIN",
};

// Vite's dev server injects inline scripts, so the CSP only applies to the built app.
if (import.meta.env.PROD) {
  headers["Content-Security-Policy"] =
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; " +
    "object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'";
}

export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  const open = url.pathname === "/healthz";
  const ok = open || isAuthorized(request.headers.get("authorization"), config.user, config.password);
  const response = ok
    ? await next()
    : new Response("Unauthorized", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Anaquel", charset="UTF-8"' },
      });
  for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
  return response;
});
