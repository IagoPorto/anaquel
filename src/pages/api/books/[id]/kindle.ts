import type { APIRoute } from "astro";
import { hasType, json } from "../../../../lib/http";
import { KINDLE_MAX_BYTES, kindleReady, sendToKindle } from "../../../../lib/kindle";
import { config } from "../../../../lib/config";
import { getBook } from "../../../../lib/library";

export const POST: APIRoute = async ({ params, request }) => {
  if (!hasType(request, "application/json")) return json({ error: "bad-request" }, 415);
  if (!kindleReady()) return json({ error: "no-kindle" }, 501);
  const body = await request.json().catch(() => null);
  const target = body?.target;
  if (!Number.isInteger(target) || !config.kindles[target]) return json({ error: "bad-request" }, 400);
  const book = await getBook(params.id ?? "");
  if (!book) return json({ error: "not-found" }, 404);
  if (book.size > KINDLE_MAX_BYTES) return json({ error: "kindle-too-large" }, 413);
  try {
    await sendToKindle(book, target);
    return json({ ok: true });
  } catch (error) {
    // The SMTP reply may carry addresses or hosts: log it, don't return it.
    console.error("Send to Kindle failed:", (error as Error).message);
    return json({ error: "failed" }, 502);
  }
};
