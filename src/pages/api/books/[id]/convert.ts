import type { APIRoute } from "astro";
import { canConvert, convert, isFormat, QueueFull } from "../../../../lib/convert";
import { hasType, json } from "../../../../lib/http";
import { getBook } from "../../../../lib/library";

/** Prepares a format, so the page can show progress and errors before it starts the download. */
export const POST: APIRoute = async ({ params, request }) => {
  if (!hasType(request, "application/json")) return json({ error: "bad-request" }, 415);
  const body = await request.json().catch(() => null);
  if (!isFormat(body?.format)) return json({ error: "bad-format" }, 400);
  const book = await getBook(params.id ?? "");
  if (!book) return json({ error: "not-found" }, 404);
  if (!(await canConvert())) return json({ error: "no-converter" }, 501);
  try {
    await convert(book, body.format);
    return json({ url: `/api/books/${book.id}/download?format=${body.format}` });
  } catch (error) {
    if (error instanceof QueueFull) return json({ error: "busy" }, 503);
    console.error(`Conversion to ${body.format} failed for "${book.file}":`, error);
    return json({ error: "failed" }, 500);
  }
};
