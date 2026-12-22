import type { APIRoute } from "astro";
import { hasType, json } from "../../../../lib/http";
import { getBook, removeBook, RemoveError } from "../../../../lib/library";

const STATUS = { "not-found": 404, "read-only": 403 } as const;

/** Takes a book off the shelf. The file goes to the library's `.trash` folder, not away. */
export const DELETE: APIRoute = async ({ params, request }) => {
  if (!hasType(request, "application/json")) return json({ error: "bad-request" }, 415);
  const book = await getBook(params.id ?? "");
  if (!book) return json({ error: "not-found" }, 404);
  try {
    await removeBook(book);
    return json({ ok: true });
  } catch (error) {
    if (error instanceof RemoveError) return json({ error: error.code }, STATUS[error.code]);
    console.error(`Could not remove "${book.file}":`, error);
    return json({ error: "failed" }, 500);
  }
};
