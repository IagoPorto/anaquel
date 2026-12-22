import type { APIRoute } from "astro";
import { copy } from "../copy";
import { repo } from "../facts";

// https://llmstxt.org: a map of the site for language models and the agents built on them.
export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const t = copy.en;
  const body = `# Anaquel

> ${t.description}

Anaquel is a self-hosted web app for a folder of epub files. It shows them as a bookcase with invented spines and covers, converts them with calibre, and emails them to Kindles. It runs in Docker on a home server, NAS, Raspberry Pi or an ordinary Windows, Mac or Linux computer (Docker Desktop), has no database and is free under the MIT licence.

Key facts:

- Install: clone the repository and run \`./install.sh\`. It needs Docker, asks for the books folder, port (4321 by default), an optional password and Kindle details, then starts Anaquel. Running it again updates it and keeps the settings.
- Formats out: AZW3, MOBI, PDF, DOCX, TXT. Formats in: EPUB, and PDF, MOBI, AZW3, FB2, DOCX, ODT or TXT converted to epub.
- Conversions: done by calibre (GPL v3), which Anaquel runs as a separate program and the Docker image includes. Anaquel's own code is MIT.
- Taking books off the shelf: the file is never deleted. It moves to a hidden \`.trash\` folder inside the library, and moving it back restores it.
- Languages: English and Spanish, following the browser.
- Privacy: no accounts, no tracking, no calls to outside services except the mail server you configure for Kindle.

## Docs

- [About Anaquel](${url("/index.md")}): what it does and how to install it
- [Anaquel en español](${url("/es/index.md")}): la misma página, en español
- [README](${repo}#readme): full setup, every setting, Send to Kindle

## Optional

- [Source code](${repo}): TypeScript and Astro
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
