import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { config } from "./config";
import { canConvert, hasOutsideReferences, QueueFull, toEpub, type Source } from "./convert";
import { readEpub, type EpubMeta } from "./epub";
import { safeFileName } from "./text";

export interface Book extends EpubMeta {
  /** Stable while the file keeps its path. */
  id: string;
  /** Path relative to the library folder. */
  file: string;
  size: number;
  addedAt: number;
}

interface Entry {
  mtime: number;
  size: number;
  /** null when the file could not be read as an epub, so we don't retry until it changes. */
  book: Book | null;
}

const INDEX_VERSION = 1;
const indexFile = path.join(config.dataDir, "index.json");

let index: Map<string, Entry> | null = null;
let running: Promise<Book[]> | null = null;

/**
 * Reads an open file, up to `max` bytes, measuring it through the same handle,
 * so the size checked is the size read even if the file changes meanwhile.
 * Returns null when it is bigger than `max`.
 */
async function readHandle(handle: fs.FileHandle, size: number, max: number): Promise<Buffer | null> {
  if (size > max) return null;
  const buffer = Buffer.alloc(size);
  let offset = 0;
  while (offset < size) {
    const { bytesRead } = await handle.read(buffer, offset, size - offset, offset);
    if (bytesRead === 0) break;
    offset += bytesRead;
  }
  return buffer.subarray(0, offset);
}

/** Opens a file, then measures and reads it through that one handle. */
async function readCapped(file: string, max: number): Promise<Buffer | null> {
  const handle = await fs.open(file, "r");
  try {
    return await readHandle(handle, (await handle.stat()).size, max);
  } finally {
    await handle.close();
  }
}

const idFor = (file: string) => createHash("sha256").update(file).digest("hex").slice(0, 12);

async function loadIndex(): Promise<Map<string, Entry>> {
  try {
    const raw = JSON.parse(await fs.readFile(indexFile, "utf8"));
    if (raw.version === INDEX_VERSION) return new Map(raw.entries);
  } catch {
    // Missing or unreadable index: rebuild it from the files.
  }
  return new Map();
}

async function saveIndex(entries: Map<string, Entry>) {
  await fs.mkdir(config.dataDir, { recursive: true });
  const tmp = `${indexFile}.tmp`;
  await fs.writeFile(tmp, JSON.stringify({ version: INDEX_VERSION, entries: [...entries] }));
  await fs.rename(tmp, indexFile);
}

async function scan(): Promise<Book[]> {
  index ??= await loadIndex();
  await fs.mkdir(config.libraryDir, { recursive: true });
  const found = await fs.readdir(config.libraryDir, { recursive: true });
  const files = found.filter(
    (f) => /\.epub$/i.test(f) && !f.split(path.sep).some((part) => part.startsWith(".")),
  );

  const next = new Map<string, Entry>();
  let changed = files.length !== index.size;

  for (const file of files) {
    // One handle per file: what is measured is what gets read, even if the file changes meanwhile.
    const handle = await fs.open(path.join(config.libraryDir, file), "r").catch(() => null);
    if (!handle) continue;
    try {
      const stat = await handle.stat();
      if (!stat.isFile()) continue;

      const known = index.get(file);
      if (known && known.mtime === stat.mtimeMs && known.size === stat.size) {
        next.set(file, known);
        continue;
      }

      changed = true;
      let book: Book | null = null;
      try {
        const data = await readHandle(handle, stat.size, config.maxEpubBytes);
        if (data) {
          const meta = readEpub(data);
          book = {
            ...meta,
            title: meta.title || path.basename(file).replace(/\.epub$/i, ""),
            id: idFor(file),
            file,
            size: stat.size,
            addedAt: stat.mtimeMs,
          };
        }
      } catch (error) {
        console.warn(`Skipping unreadable epub "${file}":`, (error as Error).message);
      }
      next.set(file, { mtime: stat.mtimeMs, size: stat.size, book });
    } finally {
      await handle.close();
    }
  }

  index = next;
  if (changed) {
    await saveIndex(next).catch((e) => console.warn("Could not save the index:", e.message));
  }
  return [...next.values()].flatMap((e) => (e.book ? [e.book] : []));
}

/** Lists the library. Only new or changed files are opened; concurrent calls share one scan. */
export function listBooks(): Promise<Book[]> {
  running ??= scan().finally(() => {
    running = null;
  });
  return running;
}

export async function getBook(id: string): Promise<Book | null> {
  return (await listBooks()).find((b) => b.id === id) ?? null;
}

export const bookPath = (book: Book) => path.join(config.libraryDir, book.file);

export class UploadError extends Error {
  constructor(public code: "too-large" | "not-epub" | "no-converter" | "unreadable" | "unsafe" | "busy") {
    super(code);
  }
}

/**
 * Streams an upload to disk, turns it into an epub if it is another format,
 * checks it and files it under its own title. `name` is the uploaded file's name,
 * which calibre falls back on for the title.
 */
export async function addBook(
  body: ReadableStream<Uint8Array>,
  from: "epub" | Source = "epub",
  name = "",
): Promise<string> {
  await fs.mkdir(config.libraryDir, { recursive: true });
  // Hidden, so a scan never picks up a half-written book.
  const work = path.join(config.libraryDir, `.upload-${randomUUID()}`);
  await fs.mkdir(work);
  try {
    const input = path.join(work, `${safeFileName(name.replace(/\.[^.]*$/, ""))}.${from}`);
    const handle = await fs.open(input, "wx");
    try {
      let bytes = 0;
      for await (const chunk of body as unknown as AsyncIterable<Uint8Array>) {
        bytes += chunk.byteLength;
        if (bytes > config.maxEpubBytes) throw new UploadError("too-large");
        await handle.writeFile(chunk);
      }
    } finally {
      await handle.close();
    }

    let file = input;
    if (from !== "epub") {
      if (from === "docx" || from === "odt") {
        let unsafe: boolean;
        try {
          const data = await readCapped(input, config.maxEpubBytes);
          if (!data) throw new UploadError("too-large");
          unsafe = hasOutsideReferences(data);
        } catch (error) {
          if (error instanceof UploadError) throw error;
          throw new UploadError("unreadable");
        }
        if (unsafe) throw new UploadError("unsafe");
      }
      if (!(await canConvert())) throw new UploadError("no-converter");
      file = path.join(work, "converted.epub");
      try {
        await toEpub(input, file, from);
      } catch (error) {
        if (error instanceof QueueFull) throw new UploadError("busy");
        console.warn(`Could not convert an uploaded ${from}:`, (error as Error).message);
        throw new UploadError("unreadable");
      }
    }

    // Measured and read in one go, so a converted book over the limit is caught here too.
    const data = await readCapped(file, config.maxEpubBytes);
    if (!data) throw new UploadError("too-large");
    let meta: EpubMeta;
    try {
      meta = readEpub(data);
    } catch {
      throw new UploadError(from === "epub" ? "not-epub" : "unreadable");
    }

    const base = safeFileName([meta.title || "Untitled", meta.authors[0]].filter(Boolean).join(" - "));
    for (let n = 1; ; n++) {
      const target = n === 1 ? `${base}.epub` : `${base} (${n}).epub`;
      try {
        // link() fails if the name is taken, so an upload can never overwrite a book.
        await fs.link(file, path.join(config.libraryDir, target));
        return target;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      }
    }
  } finally {
    await fs.rm(work, { recursive: true, force: true });
  }
}

/** Hidden, so a scan never lists what is in it. Inside the library, so moving a book there is a rename. */
export const TRASH = ".trash";

export class RemoveError extends Error {
  constructor(public code: "not-found" | "read-only") {
    super(code);
  }
}

/**
 * Takes a book off the shelf by moving its file into the library's `.trash` folder,
 * under the same relative path, so it can be put back by moving it out again.
 * Nothing is deleted except the conversions Anaquel made of it.
 * Returns where the file went, relative to the library folder.
 */
export async function removeBook(book: Book): Promise<string> {
  const from = bookPath(book);
  const dir = path.join(TRASH, path.dirname(book.file));
  const base = path.basename(book.file).replace(/\.epub$/i, "");
  try {
    await fs.mkdir(path.join(config.libraryDir, dir), { recursive: true });
    for (let n = 1; ; n++) {
      const target = path.join(dir, n === 1 ? `${base}.epub` : `${base} (${n}).epub`);
      try {
        // link() fails if the name is taken, so a book never replaces one already in the trash.
        await fs.link(from, path.join(config.libraryDir, target));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "EEXIST") continue;
        throw error;
      }
      try {
        await fs.unlink(from);
      } catch (error) {
        // Still on the shelf: don't leave a second copy in the trash.
        await fs.unlink(path.join(config.libraryDir, target)).catch(() => {});
        throw error;
      }
      index?.delete(book.file);
      await clearConversions(book);
      return target;
    }
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") throw new RemoveError("not-found");
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") throw new RemoveError("read-only");
    throw error;
  }
}

/** Conversions are named after the book's id, so they can go with it. */
async function clearConversions(book: Book) {
  const dir = path.join(config.dataDir, "converted");
  const files = await fs.readdir(dir).catch(() => [] as string[]);
  await Promise.all(
    files.filter((f) => f.startsWith(`${book.id}-`)).map((f) => fs.rm(path.join(dir, f), { force: true })),
  );
}
