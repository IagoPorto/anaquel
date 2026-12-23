# AGENTS.md

Guide for AI coding agents and humans working on **Anaquel**. `CLAUDE.md` imports this file.

## Project

A self-hosted library for epubs that looks like a real bookcase. The bookcase is the point: features never come at the cost of how it looks and feels.

- **Astro + TypeScript (strict)**, server-rendered with `@astrojs/node`. No UI framework.
- **No database.** The epub files are the source of truth; `DATA_DIR` only holds a rebuildable index and converted files.
- `src/lib/design.ts` invents each binding from a seed (title + author). Changing it changes every book on every install, so do it on purpose.
- [`STABILITY.md`](STABILITY.md) is what every 1.x release promises: books, bindings, settings, Docker tags and addresses. A change that breaks it needs a major version. The pinned bindings in `design.test.ts` are part of it: never update their values to make a test pass.
- `src/lib/epub.ts` reads metadata, `library.ts` scans and stores, `convert.ts` runs calibre, `kindle.ts` sends mail.

- `site/` is the static landing page. It imports `Volume.astro`, `design.ts` and `global.css` from the app, so check both when you touch those. `site/src/scripts/landing.ts` redraws the markup of `Volume.astro` in the browser: keep them in step.

## Commands

```bash
npm install
npm run seed         # 40 placeholder books in ./library
npm run dev
npm run check && npm test && npm run build && npm run site:build   # all must pass before a task is done
npm run e2e          # browser tests of the built app, on desktop and phone: run after npm run build
scripts/smoke.sh <image>                     # checks a Docker image, conversions included
./install.sh                                 # what users run on their server: asks, writes .env, starts Docker
```

## Rules

1. **Never commit books, covers or anything extracted from them**, not even in tests, screenshots or fixtures. Use `npm run seed` or `src/lib/testing.ts`.
2. Never commit secrets, nor print the values in `.env`.
3. Epubs are untrusted input: check sizes before inflating, never render their text as HTML (`set:html`, `innerHTML`).
4. File paths never come from the client. Routes take a book id and look it up.
5. Run external tools with `execFile` and an argument list, never through a shell.
6. Kindle addresses come only from the server's config, so the app can't be used to mail strangers.
7. State-changing routes check the content type (`hasType`), which is what stops cross-site requests.
8. Ask before adding a dependency. Pin GitHub Actions to a commit SHA.

## Git workflow

- Never commit to `main`: use a `feat/`, `fix/`, `chore/` or `docs/` branch and a pull request.
- Update `README.md` in the same PR when features, setup or variables change, and `CHANGELOG.md` under `Unreleased`.
- Agents open PRs but do not merge them unless asked.
- Code, comments and commits in English. UI text goes in `src/lib/i18n.ts`, in Spanish and English.
