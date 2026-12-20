import { defineMiddleware } from "astro:middleware";
import { Attempts, isAuthorized } from "./lib/auth";
import { config } from "./lib/config";
import { isAllowedHost } from "./lib/hosts";
import { strings } from "./lib/i18n";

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

const attempts = new Attempts();

const text = (body: string, status: number, extra: Record<string, string> = {}) =>
  new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", ...extra } });

async function handle(context: Parameters<Parameters<typeof defineMiddleware>[0]>[0], next: () => Promise<Response>) {
  const { request, url } = context;
  // Pages written at build time have no visitor to check.
  if (url.pathname === "/healthz" || context.isPrerendered) return next();

  if (!isAllowedHost(request.headers.get("host"), config.hosts)) {
    return text(
      "Anaquel does not answer to this address. Add it to ANAQUEL_HOSTS in .env and restart.\n" +
        "Anaquel no responde a esta dirección. Añádela a ANAQUEL_HOSTS en .env y reinicia.",
      421,
    );
  }

  if (!config.user && !config.password) return next();

  let address = "unknown";
  try {
    address = context.clientAddress;
  } catch {
    // The adapter did not say who is asking: count them all together.
  }
  const t = strings(request.headers.get("accept-language"));
  if (attempts.blocked(address)) return text(t.tooManyAttempts, 429, { "Retry-After": "900" });

  const header = request.headers.get("authorization");
  if (isAuthorized(header, config.user, config.password)) {
    attempts.succeed(address);
    return next();
  }
  // A browser's first request carries no password: only a wrong one counts.
  if (header) attempts.fail(address);
  return text(t.unauthorized, 401, { "WWW-Authenticate": 'Basic realm="Anaquel", charset="UTF-8"' });
}

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await handle(context, next);
  for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
  return response;
});
