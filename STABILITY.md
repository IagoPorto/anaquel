# What stays the same

From 1.0.0, Anaquel follows [semantic versioning](https://semver.org). This page says what that means here: what every 1.x release keeps, and what may change at any time.

The short version: **updating within 1.x never asks anything of you.** Run `./install.sh` again, or `docker compose pull && docker compose up -d`, and your books, settings and bookcase are as you left them. Anything that would break that waits for 2.0, and its changelog will say what to do.

## Promised for all of 1.x

### Your books

- Anaquel never edits or renames a file in your library, and never deletes a book.
- Taking a book off the shelf moves its file to `.trash/` inside the library, under the same subfolder. Moving it back puts it back on the shelf. Anaquel never empties `.trash`.
- An upload is saved as a new file named `Title - Author.epub`, or `Title - Author (2).epub` and so on. It never replaces a file.
- Files and folders whose names start with a dot are ignored, at any depth. So are files that are not `.epub`.
- Subfolders are part of the library.

### The bookcase

- **Every book keeps its binding.** A binding is worked out from the title and authors that Anaquel reads from the epub. In 1.x, the same title and authors always get the same colours, typeface, spine and cover styles, height and cover art. The same book length always gets the same thickness. The same language always gets the same spine direction.
- What may be refined in a minor release is how a binding is drawn: type sizes so that a title fits better, shadows, spacing, the room around the shelves. A book stays recognisably the same book.
- If you edit a book's title or authors, it gets a new binding. That is expected, not a break.

`src/lib/design.test.ts` pins the bindings of a few books. If it fails, the change breaks this promise and needs a major version.

### Settings

- The variables in the README's settings table keep their names and meaning: `LIBRARY_PATH`, `ANAQUEL_PORT`, `PUID`, `PGID`, `ANAQUEL_HOSTS`, `ANAQUEL_USER`, `ANAQUEL_PASSWORD`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` and `KINDLE_EMAILS`. Without Docker, so do `LIBRARY_DIR`, `DATA_DIR`, `HOST` and `PORT`.
- A new setting is optional, and leaving it unset keeps things working as before.
- Running `./install.sh` again updates Anaquel and keeps your `.env`.

### Docker

- The image is `ghcr.io/iagoporto/anaquel`, for amd64 and arm64.
- Tags: `1` follows the latest 1.x, `1.2` follows the latest 1.2.x, `1.2.3` never changes, and `latest` follows the newest release, which may one day be 2.0. Pin `1` to stay on 1.x.
- Books go in `/books`, the index and conversions in `/data`, and the port is `4321`. It runs as the user you give it (`PUID`, `PGID`).

### Addresses

- `/` is the bookcase, `/help` the help page, and `/healthz` answers `200` while Anaquel is running. Bookmarks and health checks that use them keep working.
- Without a password, anyone who can reach the server can use the library. `ANAQUEL_USER` and `ANAQUEL_PASSWORD` turn on HTTP Basic authentication for every page.

### What it runs on

- Docker, or Node 24 or later without Docker. A minor release does not raise the Node version Anaquel needs.
- Any calibre with `ebook-convert`, for conversions.
- Spanish and English. More languages can come in a minor release.

## Not promised

These may change in any release, with a line in the changelog:

- **`/api/*`.** These routes exist for the page itself, not for scripts.
- **`DATA_DIR`.** It holds an index and converted files that Anaquel rebuilds by itself. You can delete it at any time and lose nothing but the time to rebuild it.
- **Book ids.** They come from the file's path, and change if the file moves.
- **How things look and read** outside the bindings: layout, wording, help text and the landing page.
- **Dependencies, the base image and the calibre version** in the image.

## Breaking changes

A change that breaks anything above goes into a major version. Its changelog section starts with what you need to do, step by step. Security fixes are the one exception: if keeping a promise would leave you exposed, the fix ships in a minor release, and the changelog says plainly what changed.
