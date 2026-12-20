import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { strFromU8, unzipSync } from "fflate";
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

/**
 * calibre gets only what it needs from the environment. It reads files for the book,
 * so it must never see the passwords the server holds.
 */
const PASS_THROUGH =
  /^(PATH|PATHEXT|HOME|USER|LOGNAME|LANG|LANGUAGE|LC_\w+|TZ|TMPDIR|TEMP|TMP|SYSTEMROOT|WINDIR|COMSPEC|APPDATA|LOCALAPPDATA|PROGRAMDATA|USERPROFILE|XDG_\w+|FONTCONFIG_\w+|CALIBRE_\w+|QT_\w+|QTWEBENGINE_\w+)$/i;

export const calibreEnv = (env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv =>
  Object.fromEntries(Object.entries(env).filter(([name]) => PASS_THROUGH.test(name)));

const limits = () => ({ timeout: 5 * 60_000, maxBuffer: 20 * 1024 * 1024, env: calibreEnv() });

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
      const ok = await run(command, ["--version"], { timeout: 20_000, env: calibreEnv() }).then(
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
  return run(command, args, limits());
}

const pending = new Map<string, Promise<string>>();
let queue: Promise<unknown> = Promise.resolve();
let waiting = 0;

/** How many conversions may wait their turn before new ones are turned away. */
export const MAX_QUEUE = 6;

export class QueueFull extends Error {
  constructor() {
    super("Too many conversions waiting");
  }
}

/** calibre is heavy, so jobs run one at a time, and only a few may wait. */
function serial<T>(job: () => Promise<T>): Promise<T> {
  if (waiting >= MAX_QUEUE) return Promise.reject(new QueueFull());
  waiting++;
  const next = queue.then(job).finally(() => waiting--);
  queue = next.catch(() => {});
  return next;
}

const MAX_PART_BYTES = 5 * 1024 * 1024;

/**
 * DOCX and ODT files can point at files outside themselves, such as an image at
 * file:///etc/passwd, and calibre copies those into the book. Such a file is refused.
 * Links to web pages are fine.
 */
export function hasOutsideReferences(data: Uint8Array): boolean {
  let tooBig = false;
  const parts = unzipSync(data, {
    filter: (f) => {
      const wanted = /\.(rels|xml)$/i.test(f.name);
      if (wanted && f.originalSize >= MAX_PART_BYTES) tooBig = true;
      return wanted && f.originalSize < MAX_PART_BYTES;
    },
  });
  if (tooBig) return true;
  const outside = (target: string) => /^\s*(file:|[a-z]:[\\/]|[\\/])/i.test(target) || /(^|[\\/])\.\.([\\/]|$)/.test(target);
  for (const [name, bytes] of Object.entries(parts)) {
    const xml = strFromU8(bytes);
    if (/\.rels$/i.test(name)) {
      // DOCX: each relationship names a target, and External ones live outside the file.
      for (const tag of xml.match(/<(?:\w+:)?Relationship\b[^>]*>/g) ?? []) {
        const attr = (key: string) => new RegExp(`\\b${key}\\s*=\\s*(["'])(.*?)\\1`).exec(tag)?.[2] ?? "";
        const target = attr("Target");
        if (/^\s*file:/i.test(target)) return true;
        if (/^external$/i.test(attr("TargetMode")) && !/\/hyperlink$/i.test(attr("Type"))) return true;
      }
    } else {
      // ODT: images and other parts are xlink:href, which may be a path outside the file.
      for (const [, element, target] of xml.matchAll(/<([\w:-]+)\b[^>]*?\bxlink:href\s*=\s*["']([^"']*)["']/g)) {
        if (/^(text|draw):a$/.test(element!) && !/^\s*file:/i.test(target!)) continue;
        if (outside(target!)) return true;
      }
      // Word fields that pull in other files.
      if (/\b(INCLUDEPICTURE|INCLUDETEXT|LINK|DDEAUTO|DDE)\b/.test(xml) && /<w:(instrText|fldSimple)\b/.test(xml)) {
        const fields = [...xml.matchAll(/<w:instrText\b[^>]*>([^<]*)<|w:instr\s*=\s*["']([^"']*)["']/g)]
          .map((m) => m[1] ?? m[2] ?? "")
          .join(" ");
        if (/\b(INCLUDEPICTURE|INCLUDETEXT|LINK|DDEAUTO|DDE)\b/.test(fields)) return true;
      }
    }
  }
  return false;
}

/** Turns an uploaded file into an epub at `output`. */
export async function toEpub(input: string, output: string, from: Source): Promise<void> {
  // Plain text only: Markdown and Textile can reference images by path.
  const options = from === "txt" ? ["--formatting-type", "plain"] : [];
  await serial(() => ebookConvert([input, output, ...options]));
}

const convertedPath = (book: Book, format: Format) =>
  path.join(config.dataDir, "converted", `${book.id}-${Math.round(book.addedAt)}.${format}`);

/** The converted file, if it has been made already. */
export async function converted(book: Book, format: Format): Promise<string | null> {
  const out = convertedPath(book, format);
  return (await fs.access(out).then(() => true, () => false)) ? out : null;
}

/** Converts a book, or returns the cached result. One conversion runs at a time. */
export async function convert(book: Book, format: Format): Promise<string> {
  const out = convertedPath(book, format);
  const dir = path.dirname(out);
  if (await converted(book, format)) return out;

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
