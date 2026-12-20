import type { APIRoute } from "astro";
import { licensesText } from "../../../src/lib/licenses";

export const GET: APIRoute = () =>
  new Response(licensesText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
