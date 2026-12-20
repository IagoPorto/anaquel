import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

// Only to give both sides the same length for timingSafeEqual: nothing is stored.
// A random key per start means the digests are useless outside this process.
const key = randomBytes(32);
const digest = (s: string) => createHmac("sha256", key).update(s).digest();

/** Checks an HTTP Basic header in constant time. With no password configured, everyone gets in. */
export function isAuthorized(header: string | null, user: string, password: string): boolean {
  if (!user && !password) return true;
  const encoded = header?.match(/^Basic (.+)$/i)?.[1];
  if (!encoded) return false;
  const given = Buffer.from(encoded, "base64").toString("utf8");
  return timingSafeEqual(digest(given), digest(`${user}:${password}`));
}

/** Wrong passwords allowed from one address in a window, before it has to wait. */
export const MAX_FAILURES = 10;
export const LOCKOUT_MS = 15 * 60_000;

/** Counts wrong passwords per address, so the password cannot be guessed by brute force. */
export class Attempts {
  private failures = new Map<string, { count: number; since: number }>();

  constructor(
    private max = MAX_FAILURES,
    private window = LOCKOUT_MS,
    private now = () => Date.now(),
  ) {}

  blocked(address: string): boolean {
    const entry = this.failures.get(address);
    if (!entry) return false;
    if (this.now() - entry.since > this.window) {
      this.failures.delete(address);
      return false;
    }
    return entry.count >= this.max;
  }

  fail(address: string) {
    const entry = this.failures.get(address);
    if (!entry || this.now() - entry.since > this.window) this.failures.set(address, { count: 1, since: this.now() });
    else entry.count++;
    // Keep memory bounded if many addresses try.
    if (this.failures.size > 10_000) this.failures.delete(this.failures.keys().next().value!);
  }

  succeed(address: string) {
    this.failures.delete(address);
  }
}
