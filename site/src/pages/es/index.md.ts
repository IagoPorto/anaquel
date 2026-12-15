import type { APIRoute } from "astro";
import { copy } from "../../copy";
import { markdown } from "../../facts";

export const GET: APIRoute = ({ site }) =>
  new Response(markdown(copy.es, site!), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
