# Contributing

Thanks for helping. Anaquel is small on purpose, and the bookcase is the point: features never come at the cost of how it looks and feels.

## Before you start

- For anything bigger than a fix, open an issue first, so we can agree on it before you write code.
- Security problems go through [SECURITY.md](SECURITY.md), not issues.

## Working on it

```bash
npm install
npm run seed    # 40 placeholder books in ./library
npm run dev
```

Before opening a pull request, these must pass:

```bash
npm run check && npm test && npm run build && npm run site:build
npm run e2e     # browser tests, on the build from the line above
```

The browser tests use Playwright. The first time, install its browser with `npx playwright install chromium`.

[AGENTS.md](AGENTS.md) has the project's rules. The most important ones:

- **Never commit books, covers or anything taken from them**, not even as tests or screenshots. Use `npm run seed` or `src/lib/testing.ts`.
- Epubs are untrusted input: never render their text as HTML, and check sizes before inflating.
- UI text goes in `src/lib/i18n.ts`, in Spanish and English.
- Update `README.md` and `CHANGELOG.md` (under `Unreleased`) in the same pull request.
- Ask in the issue before adding a dependency.
- Keep to [STABILITY.md](STABILITY.md): what it promises for 1.x does not change outside a major version.

## Licence

Anaquel is under the [MIT License](LICENSE). By sending a contribution, you agree that it is released under that licence, and you confirm that you have the right to do so.
