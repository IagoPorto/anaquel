import net from "node:net";

/**
 * Names that only resolve inside a home network or a tailnet. A website cannot point
 * them at your server, which is what a DNS rebinding attack needs.
 */
const PRIVATE_SUFFIXES = [".localhost", ".local", ".lan", ".home", ".home.arpa", ".internal", ".localdomain", ".ts.net"];

/** "solaris:4321" -> "solaris", "[::1]:4321" -> "::1". */
export function hostName(header: string): string {
  const host = header.trim().toLowerCase();
  if (host.startsWith("[")) return host.slice(1, host.indexOf("]"));
  return host.replace(/:\d+$/, "").replace(/\.$/, "");
}

/** Parses ANAQUEL_HOSTS: "books.example.com, .example.org" (a leading dot takes subdomains). */
export const parseHosts = (raw: string | undefined): string[] =>
  (raw ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase().replace(/\.$/, ""))
    .filter(Boolean);

/**
 * Answers only to an IP address, a name without dots, a home-network name, or a name in
 * ANAQUEL_HOSTS. That stops another website from reaching the library through your browser.
 */
export function isAllowedHost(header: string | null, allowed: string[]): boolean {
  if (!header) return false;
  const name = hostName(header);
  if (!name) return false;
  if (net.isIP(name) || name === "localhost" || !name.includes(".")) return true;
  if (PRIVATE_SUFFIXES.some((suffix) => name.endsWith(suffix))) return true;
  return allowed.some((entry) => (entry.startsWith(".") ? name.endsWith(entry) || name === entry.slice(1) : name === entry));
}
