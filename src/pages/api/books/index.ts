import type { APIRoute } from "astro";
import { hasType, json } from "../../../lib/http";
import { addBook, UploadError } from "../../../lib/library";

export const POST: APIRoute = async ({ request }) => {
  if (!hasType(request, "application/epub+zip")) return json({ error: "not-epub" }, 415);
  if (!request.body) return json({ error: "not-epub" }, 400);
  try {
    return json({ file: await addBook(request.body) }, 201);
  } catch (error) {
    if (error instanceof UploadError) {
      return json({ error: error.code }, error.code === "too-large" ? 413 : 422);
    }
    console.error("Upload failed:", error);
    return json({ error: "failed" }, 500);
  }
};
