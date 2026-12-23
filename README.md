<div align="center">

<img src="public/favicon.svg" width="72" alt="">

# Anaquel

**Your epubs, on a real bookcase.**

A self-hosted library where every book has a spine. Hover over one and it slides off the shelf and turns to show its cover.

**[Website](https://anaquel.iagoporto.com)** · **English** · [Español](README.es.md)

[![CI](https://github.com/IagoPorto/anaquel/actions/workflows/ci.yml/badge.svg)](https://github.com/IagoPorto/anaquel/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-2d5a4a.svg)](LICENSE)
![Self-hosted](https://img.shields.io/badge/self--hosted-Docker-2d5a4a?logo=docker&logoColor=white)
![Astro](https://img.shields.io/badge/Astro-SSR-2d5a4a?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-2d5a4a?logo=typescript&logoColor=white)
![calibre](https://img.shields.io/badge/conversions-calibre-2d5a4a)

<img src="docs/screenshots/bookcase-en.webp" alt="The pointer glides along a green bookcase full of classics; each spine slides out as it passes, and a click opens Jane Eyre">

</div>

*Anaquel* is Spanish for a single shelf in a bookcase. The books in these pictures are placeholders made by `npm run seed`: every spine and cover is invented by Anaquel from the title and author.

<table>
  <tr>
    <td width="66%" valign="top"><img src="docs/screenshots/open-book-en.jpg" alt="Moby-Dick open: details on the left page; download, Send to Kindle and other formats on the right"></td>
    <td width="17%" valign="top"><img src="docs/screenshots/phone-shelf-en.jpg" alt="The bookcase on a phone"></td>
    <td width="17%" valign="top"><img src="docs/screenshots/phone-book-en.jpg" alt="A book open on a phone, as one page"></td>
  </tr>
  <tr>
    <td align="center"><sub>Click a book and its cover swings open</sub></td>
    <td align="center" colspan="2"><sub>On a phone</sub></td>
  </tr>
</table>

## What it does

- **Invents a binding for every book.** Colours, typeface, spine and cover art come from the title and author, so a book looks the same every time and on every server.
- **Follows how real books look.** Thickness comes from the book's length. English spines read top to bottom; Spanish, French and Italian ones read bottom to top.
- **Opens the book.** Click it and the cover swings open: the details and blurb are on the left page, and what you can do with the book is on the right.
- **Downloads** the epub, or converts it to AZW3, MOBI, PDF, DOCX or TXT. [calibre](https://calibre-ebook.com) does every conversion: Anaquel runs its `ebook-convert`, and the Docker image comes with it.
- **Sends to Kindle** by email, to as many Kindles as you set up.
- **Takes new books** by drag and drop, or straight from the folder. PDF, MOBI, AZW3, AZW, FB2, DOCX, ODT and TXT files are converted to epub on the way in, by calibre too.
- **Takes books off the shelf** from the open book, after asking twice. The file is not deleted: it moves to a hidden `.trash` folder inside the library, keeping its subfolder, and you get it back by moving it out again.
- **Searches and sorts** by author, title, date added or colour.
- **Speaks** Spanish and English, following your browser.

There is no database: the folder of epubs is the library. Anaquel never edits or renames your files, and never deletes a book: taking one off the shelf moves it to `.trash`, which you empty yourself when you want.

## Run it

On any Linux server, NAS or Raspberry Pi with [Docker](https://docs.docker.com/engine/install/):

```bash
git clone https://github.com/IagoPorto/anaquel.git
cd anaquel
./install.sh
```

The installer asks where your epubs are, which port to use, an optional password and, if you like, your Kindle details. Then it builds and starts Anaquel and prints its address. The first build takes a few minutes, because the image includes [calibre](https://calibre-ebook.com) for the conversions.

To update, run `git pull` and `./install.sh` again. It keeps your settings in `.env`. Within 1.x an update never asks anything else of you: [STABILITY.md](STABILITY.md) lists what stays the same, from your files to every book's binding.

### On your own computer

No server? Anaquel runs just as well on a Windows, Mac or Linux computer. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) (free for personal use) and open it, then:

- **Mac or Linux:** open Terminal and run the three lines above.
- **Windows:** open PowerShell and run:

  ```powershell
  git clone https://github.com/IagoPorto/anaquel.git
  cd anaquel
  docker compose up -d --build
  ```

Unless you gave the installer another folder, put your epubs in the `library` folder inside `anaquel`, and open [http://localhost:4321](http://localhost:4321). Anaquel works while the computer is on; phones and tablets on the same Wi-Fi can open it at your computer's address, such as `http://192.168.1.20:4321`. No git? On GitHub, choose **Code → Download ZIP**, unzip it, open a terminal in that folder and run only the last line.

### Install it as an app

Anaquel can open as an app, with its own icon and window:

- **Computer (Chrome or Edge):** the install icon at the end of the address bar, or the menu → *Install Anaquel*.
- **iPhone or iPad (Safari):** *Share → Add to Home Screen*.
- **Android (Chrome):** menu ⋮ → *Install app*.

Browsers only install apps from secure addresses: `https://` and `localhost`. From `http://192.168.1.20:4321`, Android and computers only make a shortcut that opens in a tab. The easiest way to get https at home is [Tailscale](https://tailscale.com/kb/1312/serve): turn HTTPS on in its console and run `tailscale serve --bg 4321` on the server. Anaquel accepts `*.ts.net` addresses as they are; for your own domain behind Caddy or Nginx, add it to `ANAQUEL_HOSTS`.

The **?** button at the top of the bookcase opens a help page. It shows whether conversions and Send to Kindle are on, and how to turn them on.

### By hand

```bash
cp .env.example .env    # set LIBRARY_PATH to your epubs
mkdir -p library
docker compose up -d --build
```

Open `http://your-server:4321`.

### Without Docker

You need [Node](https://nodejs.org) 24 or later and, for conversions, calibre:

| System | calibre |
|---|---|
| macOS | `brew install --cask calibre` |
| Debian, Ubuntu | `sudo apt install calibre` |
| Windows | `winget install calibre.calibre` |

Or download it from [calibre-ebook.com](https://calibre-ebook.com/download). Anaquel finds it on the `PATH` or where the macOS and Windows installers put it, and picks it up within 30 seconds of installing, with no restart.

```bash
npm ci && npm run build
LIBRARY_DIR=/path/to/epubs DATA_DIR=./data PORT=4321 npm start
```

### Settings

All of them are optional and live in `.env`.

| Variable | What it is |
|---|---|
| `LIBRARY_PATH` | Folder with your epubs on the host. Subfolders are included. |
| `ANAQUEL_PORT` | Port on the host. `4321` if unset. |
| `PUID`, `PGID` | User that owns that folder (`id -u`, `id -g`). Uploads need write access. |
| `ANAQUEL_HOSTS` | Domain names it answers to, besides IP addresses and home-network names (`solaris`, `nas.local`, `*.lan`, `*.home.arpa`, `*.ts.net`). Needed behind a reverse proxy with a public domain: `books.example.com`, or `.example.com` for its subdomains. |
| `ANAQUEL_USER`, `ANAQUEL_PASSWORD` | Asks for this user and password. Without them, anyone who can reach the server can use the library. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Mail account used to send to Kindle. |
| `KINDLE_EMAILS` | One or more Kindles: `Ana:ana_123@kindle.com,Leo:leo_456@kindle.com` |

Anaquel is made for a home network or a VPN such as Tailscale. To put it on the internet, set a password and use an HTTPS reverse proxy.

### Security

- **Set a password** unless you trust everyone on your network. After 10 wrong passwords, an address waits 15 minutes.
- Anaquel only answers to the names above, so a website you visit cannot reach it through your browser by pointing its own domain at your server (DNS rebinding). Any other name gets *421* until you add it to `ANAQUEL_HOSTS`.
- DOCX and ODT files that point at files outside themselves, such as an image linked from the server's disk, are refused instead of converted, because calibre would copy those files into the book. Save the document with its images embedded.
- Anyone who can open the library can take books off the shelf, so the password matters here too. Nothing is lost: they wait in `.trash`. If the library folder is read-only, Anaquel says so and leaves the book where it is.
- calibre runs without the server's passwords in its environment, a few conversions at most wait their turn, and converting only starts from the book's page, never from a link.

Found a security problem? Please report it privately through GitHub's *Report a vulnerability*, not in an issue.

### Send to Kindle

1. In Amazon, go to **Content & Devices → Preferences → Personal Document Settings**.
2. Copy your Kindle's address into `KINDLE_EMAILS`.
3. Add your `SMTP_FROM` address to the approved senders on that same page. Amazon silently drops anything else.

With Gmail, use `smtp.gmail.com`, port `587` and an [app password](https://myaccount.google.com/apppasswords): 16 letters Google makes for one program, since it does not let other programs send with your account's password. It needs 2-Step Verification, works only for sending, and can be deleted at any time. It still opens the account's mail, so keep it only in `.env`; a Gmail account just for sending books is the calmest choice. The help page walks through it. Amazon accepts up to 50 MB per email.

## Develop

Needs Node 24.

```bash
npm install
npm run seed    # 40 placeholder classics in ./library
npm run dev     # http://localhost:4321
```

`npm run check`, `npm test` and `npm run build` must pass, and so must `npm run e2e`: browser tests that run the build against a fresh set of placeholder books, on a desktop and a phone screen, to check the bookcase, search, the open book, downloads and taking a book off the shelf. The first time, install their browser with `npx playwright install chromium`. Conversions work once calibre is installed (see above). Until then their buttons are greyed out.

| Path | What's there |
|---|---|
| `src/lib/design.ts` | Invents the bindings: palettes, typefaces and cover art |
| `src/lib/epub.ts`, `library.ts` | Read epubs and keep the index |
| `src/lib/convert.ts`, `kindle.ts` | calibre and email |
| `src/components/Volume.astro`, `src/styles/global.css` | The 3D books and the bookcase |
| `e2e/` | The browser tests |
| `site/` | The landing page |

### Releasing

1. Check the change against [STABILITY.md](STABILITY.md): anything that breaks it needs a new major version.
2. In a PR, set `version` in `package.json` and rename `## Unreleased` in `CHANGELOG.md` to `## X.Y.Z (date)`, with a fresh `## Unreleased` above it. Merge it.
3. Tag `main` and push the tag:
   ```bash
   git tag -a vX.Y.Z -m "Anaquel X.Y.Z" && git push origin vX.Y.Z
   ```

The tag publishes the image to `ghcr.io/iagoporto/anaquel` as `X.Y.Z`, `X.Y`, `X` and `latest`, for amd64 and arm64, and creates the GitHub release with that version's notes from the changelog. The help page shows which version is running.

### Landing page

`site/` holds the public website, in English and Spanish. It is fully static and reuses the app's own book components, so the bookcase on it is the real one.

```bash
npm run site:dev                                  # http://localhost:4321
SITE_URL=https://your-domain npm run site:build   # writes site/dist
```

`SITE_URL` goes into the canonical links, social previews, `sitemap.xml` and `robots.txt`. Any static host can serve `site/dist`. The `Landing page` workflow builds it with `SITE_URL=https://anaquel.iagoporto.com` and publishes it to GitHub Pages on every push to `main` that touches it.

Besides the two pages, the build writes what search engines and AI agents look for:

- `sitemap.xml` with both languages, and `robots.txt`, which lets everyone in.
- `llms.txt`, a summary and map of the site for language models ([llmstxt.org](https://llmstxt.org)), and `index.md` and `es/index.md`, each page as Markdown. The pages link to their Markdown version.
- schema.org data (`SoftwareApplication`), Open Graph and Twitter card tags on each page.

The text all comes from `site/src/copy.ts` (`site/src/facts.ts` builds the Markdown and schema.org from it), so they never drift apart.

### Icons

`npm run icons` draws `favicon.ico`, the PNG icons and the Apple touch icon from the same shapes as `public/favicon.svg`, for both the app and the landing page. Run it after changing the SVG, and change both.

## Ideas

- [ ] OPDS feed, to browse the library from e-readers
- [ ] Shelves by collection or series
- [ ] Choose a book's binding by hand
- [ ] Other bookcases: pine, white, night

## Built on

Anaquel is a thin layer over free software that does a lot of the work:

| Project | What it does here | License |
|---|---|---|
| [calibre](https://calibre-ebook.com), by Kovid Goyal | Every format conversion, in both directions | GPL v3 |
| [Astro](https://astro.build) and `@astrojs/node` | The pages and the server | MIT |
| [fflate](https://github.com/101arrowz/fflate) and [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser) | Open epubs and read their metadata | MIT |
| [Nodemailer](https://nodemailer.com) | Sends books to Kindle | MIT-0 |
| Young Serif, Jost, Alegreya, Bodoni Moda and Barlow Condensed, through [Fontsource](https://fontsource.org) | The typefaces, on the page and on the spines | SIL Open Font License |

calibre is not part of Anaquel's code and is never linked into it: Anaquel runs `ebook-convert` as a separate program, if it is installed. The Docker image installs it from Debian's `calibre` package, so the image also contains GPL v3 software. Its source is at [github.com/kovidgoyal/calibre](https://github.com/kovidgoyal/calibre) and in Debian.

The Docker image holds calibre, Debian packages and the npm packages, each under its own license; [NOTICE](NOTICE) says where each one's source is, and the image carries it at `/usr/share/doc/anaquel/NOTICE`. The typefaces' licenses are served at `/licenses.txt`, by the app and the landing page.

## License

Anaquel's own code is [MIT](LICENSE). calibre and the other projects above keep their own licenses. Only add books you have the right to keep: Anaquel does not remove DRM.

Kindle is a trademark of Amazon.com, Inc. or its affiliates. Anaquel is not affiliated with or endorsed by Amazon.

See [CONTRIBUTING.md](CONTRIBUTING.md) to contribute and [SECURITY.md](SECURITY.md) to report a security problem.
