import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { config } from "./config";
import { bookPath, type Book } from "./library";

const run = promisify(execFile);

export const FORMATS = {
  azw3: "application/vnd.amazon.ebook",
  mobi: "application/x-mobipocket-ebook",
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain; charset=utf-8",
} as const;

export type Format = keyof typeof FORMATS;

export const isFormat = (v: unknown): v is Format => typeof v === "string" && Object.hasOwn(FORMATS, v);

/**
 * What uploads may be turned into epubs. No HTML, RTF or Markdown: those can point
 * calibre at files on the server and pull them into the book.
 */
export const SOURCES = ["pdf", "mobi", "azw3", "azw", "fb2", "docx", "odt", "txt"] as const;

export type Source = (typeof SOURCES)[number];

export const isSource = (v: unknown): v is Source => SOURCES.includes(v as Source);

/** Where calibre puts ebook-convert when it is not on the PATH. */
const CANDIDATES = [
  "ebook-convert",
  "/Applications/calibre.app/Contents/MacOS/ebook-convert",
  "C:\\Program Files\\Calibre2\\ebook-convert.exe",
];

const limits = { timeout: 5 * 60_000, maxBuffer: 20 * 1024 * 1024 };

let found: string | null = null;
let lookup: Promise<string | null> | null = null;
let lookedAt = 0;

/** Finds calibre's ebook-convert. A miss is retried after 30 s, so installing calibre needs no restart. */
function converter(): Promise<string | null> {
  if (found) return Promise.resolve(found);
  if (lookup && Date.now() - lookedAt < 30_000) return lookup;
  lookedAt = Date.now();
  lookup = (async () => {
    for (const command of CANDIDATES) {
      const ok = await run(command, ["--version"], { timeout: 20_000 }).then(
        () => true,
        () => false,
      );
      if (ok) return (found = command);
    }
    return null;
  })();
  return lookup;
}

/** Conversion needs calibre. The Docker image ships it. */
export async function canConvert(): Promise<boolean> {
  return (await converter()) !== null;
}

async function ebookConvert(args: string[]) {
  const command = await converter();
  if (!command) throw new Error("calibre is not installed");
  return run(command, args, limits);
}

const pending = new Map<string, Promise<string>>();
let queue: Promise<unknown> = Promise.resolve();

/** calibre is heavy, so jobs run one at a time. */
function serial<T>(job: () => Promise<T>): Promise<T> {
  const next = queue.then(job);
  queue = next.catch(() => {});
  return next;
}

/** Turns an uploaded file into an epub at `output`. */
export async function toEpub(input: string, output: string, from: Source): Promise<void> {
  // Plain text only: Markdown and Textile can reference images by path.
  const options = from === "txt" ? ["--formatting-type", "plain"] : [];
  await serial(() => ebookConvert([input, output, ...options]));
}

/** Converts a book, or returns the cached result. One conversion runs at a time. */
export async function convert(book: Book, format: Format): Promise<string> {
  const dir = path.join(config.dataDir, "converted");
  const out = path.join(dir, `${book.id}-${Math.round(book.addedAt)}.${format}`);
  const exists = await fs.access(out).then(() => true, () => false);
  if (exists) return out;

  const running = pending.get(out);
  if (running) return running;

  const job = serial(async () => {
    await fs.mkdir(dir, { recursive: true });
    // calibre picks the output format from the extension, so keep it last.
    const tmp = path.join(dir, `.tmp-${path.basename(out)}`);
    try {
      await ebookConvert([bookPath(book), tmp]);
      await fs.rename(tmp, out);
      return out;
    } finally {
      await fs.rm(tmp, { force: true });
    }
  });
  pending.set(out, job);
  return job.finally(() => pending.delete(out));
}
