import path from "node:path";
import { parseHosts } from "./hosts";

export interface KindleTarget {
  name: string;
  address: string;
}

/** Parses "Ana:ana@kindle.com, Leo:leo@kindle.com". A bare address gets the name "Kindle". */
export function parseKindleTargets(raw: string | undefined): KindleTarget[] {
  return (raw ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .flatMap((entry) => {
      const i = entry.indexOf(":");
      const name = i === -1 ? "Kindle" : entry.slice(0, i).trim();
      const address = i === -1 ? entry : entry.slice(i + 1).trim();
      return /^[^\s@]+@[^\s@]+$/.test(address) ? [{ name: name || "Kindle", address }] : [];
    });
}

const env = process.env;

export const config = {
  libraryDir: path.resolve(env.LIBRARY_DIR || "./library"),
  dataDir: path.resolve(env.DATA_DIR || "./data"),
  user: env.ANAQUEL_USER || "",
  password: env.ANAQUEL_PASSWORD || "",
  maxEpubBytes: 200 * 1024 * 1024,
  smtp: {
    host: env.SMTP_HOST || "",
    port: Number(env.SMTP_PORT) || 587,
    user: env.SMTP_USER || "",
    password: env.SMTP_PASSWORD || "",
    from: env.SMTP_FROM || env.SMTP_USER || "",
  },
  kindles: parseKindleTargets(env.KINDLE_EMAILS),
  /** Domain names Anaquel answers to, besides IP addresses and home-network names. */
  hosts: parseHosts(env.ANAQUEL_HOSTS),
};

if (config.user && !config.password) {
  console.warn("ANAQUEL_USER is set but ANAQUEL_PASSWORD is empty: the password is blank. Set ANAQUEL_PASSWORD.");
}
