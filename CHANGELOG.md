# Changelog

## Unreleased

- The README has screenshots of the bookcase and the open book, on desktop and phone, and a Spanish version, `README.es.md`.

## 0.1.0 (2026-12-15)

The first release.

### The bookcase

- Every epub gets an invented spine and cover, worked out from its title and author, so a book looks the same everywhere. Thickness follows the book's length, and spines read the way they do in the book's language.
- Point at a book and it slides off the shelf to show its cover. Click it and the cover swings open onto two pages: details, reading time and blurb on the left; downloads, Kindle and formats on the right. Phones get a single page.
- Search by title or author, and sort by author, title, date added or colour.

### Library work

- Download the epub, or convert it to AZW3, MOBI, PDF, DOCX or TXT with calibre.
- Send to Kindle by email, to as many Kindles as you set up.
- Add books by drag and drop or straight into the folder. PDF, MOBI, AZW3, AZW, FB2, DOCX, ODT and TXT come in as epubs.
- No database: the folder of epubs is the library, and Anaquel never changes your files.
- English and Spanish, following the browser.

### Running it

- Docker image with calibre inside, for amd64 and arm64.
- `install.sh` sets it up in one go: it asks a few questions, writes `.env` and starts it.
- A help page (the **?** button) shows whether conversions and Send to Kindle are on, and how to turn them on. Their buttons stay visible, greyed out, until they are.
- Optional password, and `ANAQUEL_PORT` to pick the port.
- Icons and a web manifest, so it can sit on a phone's home screen.

### Landing page

- A static site in English and Spanish that runs the real bookcase, with a bindery to try your own titles and a sample of the open book.
- Says plainly what Anaquel is built on: calibre does the conversions, and the page and README credit it and the other projects, with their licenses.
- Open Graph and Twitter cards, schema.org data, `sitemap.xml` and `robots.txt`, plus `llms.txt` and each page as Markdown for AI agents.
