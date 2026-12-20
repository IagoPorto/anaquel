import { createReadStream } from "node:fs";
import fs from "node:fs/promises";
import { Readable } from "node:stream";
import type { APIRoute } from "astro";
import { converted, FORMATS, isFormat } from "../../../../lib/convert";
import { json } from "../../../../lib/http";
import { bookPath, getBook } from "../../../../lib/library";
import { safeFileName } from "../../../../lib/text";

/**
 * Sends the epub, or a format that POST /convert has already made. A GET never starts
 * calibre, so a link or image on another site cannot queue conversions.
 */
export const GET: APIRoute = async ({ params, url }) => {
  const format = url.searchParams.get("format") ?? "epub";
  if (format !== "epub" && !isFormat(format)) return json({ error: "bad-format" }, 400);
  const book = await getBook(params.id ?? "");
  if (!book) return json({ error: "not-found" }, 404);

  let file = bookPath(book);
  let type = "application/epub+zip";
  if (format !== "epub") {
    const ready = await converted(book, format);
    if (!ready) return json({ error: "not-converted" }, 409);
    file = ready;
    type = FORMATS[format];
  }

  const { size } = await fs.stat(file);
  const name = `${safeFileName(book.title)}.${format}`;
  const ascii = name.normalize("NFD").replace(/[^\x20-\x7e]/g, "");
  return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, {
    headers: {
      "Content-Type": type,
      "Content-Length": String(size),
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`,
      "Cache-Control": "private, no-cache",
    },
  });
};
