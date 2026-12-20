import type { APIRoute } from "astro";
import { isSource, type Source } from "../../../lib/convert";
import { hasType, json } from "../../../lib/http";
import { addBook, UploadError } from "../../../lib/library";

const STATUS = { "too-large": 413, "no-converter": 415, "not-epub": 422, unreadable: 422, unsafe: 422, busy: 503 } as const;

/**
 * Takes an epub as `application/epub+zip`, or another format as
 * `application/octet-stream` with `?from=pdf` (see SOURCES) and `&name=` the file's name.
 */
export const POST: APIRoute = async ({ request, url }) => {
  const from = url.searchParams.get("from") ?? "epub";
  const name = (url.searchParams.get("name") ?? "").slice(0, 300);
  const accepted =
    from === "epub" ? hasType(request, "application/epub+zip") : isSource(from) && hasType(request, "application/octet-stream");
  if (!accepted) return json({ error: "unsupported" }, 415);
  if (!request.body) return json({ error: "not-epub" }, 400);
  try {
    return json({ file: await addBook(request.body, from as "epub" | Source, name) }, 201);
  } catch (error) {
    if (error instanceof UploadError) return json({ error: error.code }, STATUS[error.code]);
    console.error("Upload failed:", error);
    return json({ error: "failed" }, 500);
  }
};
