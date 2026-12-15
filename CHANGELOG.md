# Changelog

## Unreleased

- Bookcase with invented spines and covers, search and sorting.
- Download, conversion to AZW3, MOBI, PDF, DOCX and TXT, and Send to Kindle.
- Uploads by drag and drop.
- Docker image and optional password.
- Landing page in English and Spanish, with a bindery to try your own titles.
- A book now leaves the shelf completely before it turns, so its cover no longer passes through the next book.
- Clicking a book opens it instead of a dialog box: the cover swings open onto two pages, with the details on the left and downloads, Kindle and formats on the right. A single page on phones.
- Estimated reading time for every book.
- Uploads in PDF, MOBI, AZW3, AZW, FB2, DOCX, ODT or TXT are converted to epub with calibre.
- `install.sh` sets Anaquel up with Docker in one go: it asks a few questions, writes `.env` and starts it.
- A help page (the **?** button) shows whether conversions and Send to Kindle are on and how to turn them on. Their buttons now always show, greyed out with a link when they are off.
- calibre is found where the macOS and Windows installers put it, and within 30 seconds of installing it, without a restart.
- `ANAQUEL_PORT` picks the port with Docker Compose.
- Icons everywhere: `favicon.ico`, PNG and maskable icons, an Apple touch icon and a web manifest, for the app and the landing page (`npm run icons`).
- Landing page SEO: Twitter card and fuller Open Graph tags, schema.org data, `sitemap.xml` and `robots.txt`.
- Landing page for AI agents: `llms.txt`, and each page as Markdown (`/index.md`, `/es/index.md`).
- The landing page installs with `./install.sh`, in three lines.
- "Made by Iago Porto" on the landing page links to iagoporto.com.
