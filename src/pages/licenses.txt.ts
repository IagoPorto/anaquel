import type { APIRoute } from "astro";
import { licensesText } from "../lib/licenses";

// Written once at build time, while node_modules still has every licence.
export const prerender = true;

export const GET: APIRoute = () =>
  new Response(licensesText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
