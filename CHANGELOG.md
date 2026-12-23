# Changelog

## Unreleased

## 1.0.0 (2026-12-23)

Anaquel is stable. From this release on, updating within 1.x never asks anything of you: your books, every book's binding, your settings, the Docker image's tags and the addresses stay the same. [STABILITY.md](STABILITY.md) says exactly what is promised.

### The bookcase

- Take a book off the shelf from the open book: the first press says where it goes, the second takes it off and the gap closes up. The file is not deleted but moved to a hidden `.trash` folder in the library, under the same subfolder, so moving it back puts it back on the shelf. Its conversions are deleted. A read-only library folder gets a clear message instead. The README no longer says Anaquel never touches your files: it never edits them, and never deletes a book.
- The landing page's sample of the open book shows the new link, and `llms.txt` explains where books taken off the shelf go.
- Pages that do not exist get their own 404, in the app and on the landing page: a shelf with a gap where a book should be, and its neighbour leaning into it. The app answers in the browser's language; the landing page picks Spanish for addresses under `/es/` or a Spanish browser. API routes still answer with JSON.

### What stays the same

- [STABILITY.md](STABILITY.md) says what every 1.x release keeps: your files, each book's binding, the settings, the Docker image's tags and folders, and the addresses `/`, `/help` and `/healthz`. It also says what may change at any time, such as `/api/*` and `DATA_DIR`. A test pins the bindings of a few books, so a change that would give existing books new bindings fails.
- The Docker image also gets a major-version tag (`1` from 1.0.0 on), to stay on 1.x without pinning a minor version.
- `docker-compose.yml` uses the image tag `1` instead of `latest`, so pulling the image keeps you on 1.x. `install.sh` builds the image itself, as before.
- Anaquel needs Node 24 or later without Docker, as the README already said and CI tests. `package.json` asked for 22.12.

### For developers

- Browser tests (`npm run e2e`, with Playwright) run the built app against placeholder books on a desktop and a phone screen: the bookcase, search, sorting, the open book, downloading, taking a book off the shelf, Spanish and the 404 page. CI runs them on every pull request.

### Security

- `package.json` overrides svgo's `css-select` to ^7 and `css-what` to ^8, which bring `domutils` 4.1.2. That clears a high-severity `domutils` advisory ([GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) and related ones) and the moderate `css-what` ones, all reached through Astro's svgo. Anaquel never loads svgo (it is only used with Astro's `svgoOptimizer`), so none of them could be reached, but CI's audit failed on them. Drop the override once svgo depends on `css-select` 7 itself.
- The library measures and reads each epub through one open file, so a book that grows between the size check and the read can no longer slip past the size limit. Uploads are checked the same way.
- Epub descriptions lose their HTML tags until none is left, so nested tags cannot leave a `<script>` behind. The text was never rendered as HTML, so this was not exploitable.
- The password comparison hashes with HMAC and a random key per start instead of plain SHA-256. Nothing is stored: the hash only gives both sides the same length for a constant-time comparison, and the 10-attempt lockout is what stops guessing.

## 0.1.0 (2026-12-20)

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

### Docs and website

- The landing page is published to GitHub Pages at anaquel.iagoporto.com by a new workflow, and the README opens with an animation of the bookcase and a link to it.
- The help page and the README explain how to install Anaquel as an app on a computer, iPhone or Android, why that needs https, and how to get it with Tailscale. Chrome and Edge show an Install button right on the help page.
- The landing page and the README explain how to run Anaquel on your own Windows, Mac or Linux computer with Docker Desktop, not only on a server.
- The README has screenshots of the bookcase and the open book, on desktop and phone, and a Spanish version, `README.es.md`.

### Phones, help and translations

- Phones and tablets: bigger touch targets for the format buttons, the help page's back link and the landing's page slider; the book's close button has its own disc so it no longer blends into the header behind it; the install commands wrap on narrow screens.
- The book count says "1 book", not "1 books", when a search leaves a single book.
- The password prompt's cancel page and the too-many-attempts page are in Spanish or English, following the browser.
- The help page explains Gmail app passwords step by step: why Google asks for one, how to make it and how to keep it safe.

### Legal

- The app and the landing page serve `/licenses.txt`, with the typefaces' SIL Open Font License and copyright notices, which the trimmed font files no longer carry, and Anaquel's MIT licence.
- The Docker image carries a `NOTICE` (`/usr/share/doc/anaquel/NOTICE`) that lists the software it includes, calibre's GPL v3 among it, and where each one's source is. Its licence label no longer says only MIT.
- A note that Kindle is a trademark of Amazon and Anaquel is not affiliated, on the landing page, the help page and in the README, which also says that Anaquel does not remove DRM.
- `SECURITY.md` and `CONTRIBUTING.md`.

### Security

- DOCX and ODT uploads that point at files outside the document are refused. calibre copied such files into the converted book, so anyone who could upload could read files on the server, the passwords in its environment included.
- calibre runs with only the environment it needs, without the server's passwords.
- Anaquel only answers to IP addresses, home-network names and the domains in the new `ANAQUEL_HOSTS`, which stops DNS rebinding. **Behind a reverse proxy with a public domain, add that domain to `ANAQUEL_HOSTS`.**
- After 10 wrong passwords, an address waits 15 minutes. Setting `ANAQUEL_USER` without `ANAQUEL_PASSWORD` logs a warning.
- Downloading another format only serves files that were already converted, so a link on another site cannot start conversions. At most 6 conversions wait their turn.
- The installer recommends a password and asks for extra domain names. The Docker base image is pinned by digest.
