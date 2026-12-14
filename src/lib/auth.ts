import { createHash, timingSafeEqual } from "node:crypto";

const digest = (s: string) => createHash("sha256").update(s).digest();

/** Checks an HTTP Basic header in constant time. With no password configured, everyone gets in. */
export function isAuthorized(header: string | null, user: string, password: string): boolean {
  if (!user && !password) return true;
  const encoded = header?.match(/^Basic (.+)$/i)?.[1];
  if (!encoded) return false;
  const given = Buffer.from(encoded, "base64").toString("utf8");
  return timingSafeEqual(digest(given), digest(`${user}:${password}`));
}
