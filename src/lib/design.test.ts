import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { designBook, PALETTES } from "./design";

const book = (title: string, pages = 300, language = "en") => ({
  title,
  authors: ["Ana Pérez"],
  surname: "Pérez",
  language,
  pages,
});

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe("designBook", () => {
  it("always gives the same book the same binding", () => {
    expect(designBook(book("Walden"))).toEqual(designBook(book("Walden")));
    expect(designBook(book("Walden"))).not.toEqual(designBook(book("Dracula")));
  });

  it("makes longer books thicker, within limits", () => {
    const widths = [1, 100, 400, 800, 5000].map((p) => designBook(book("Walden", p)).width);
    expect(widths).toEqual([...widths].sort((a, b) => a - b));
    expect(widths[0]).toBeGreaterThanOrEqual(24);
    expect(widths.at(-1)).toBeLessThanOrEqual(68);
  });

  it("turns the spine the way each language prints it", () => {
    expect(designBook(book("Niebla", 200, "es")).upward).toBe(true);
    expect(designBook(book("Dracula", 200, "en")).upward).toBe(false);
  });

  it("gives usable sizes to any title", () => {
    for (const title of ["I", "Supercalifragilisticexpialidocious", "Word ".repeat(60), "戦争と平和", ""]) {
      const d = designBook(book(title));
      for (const size of [d.spineSize, d.authorSize, d.coverSize]) {
        expect(size).toBeGreaterThan(6);
        expect(size).toBeLessThanOrEqual(30);
      }
    }
  });

  it("draws covers with few, valid paths", () => {
    for (let i = 0; i < 200; i++) {
      const { art } = designBook(book(`Book ${i}`));
      expect(art.shapes.length).toBeLessThanOrEqual(4);
      for (const s of art.shapes) expect(s.d).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
});

it.each(PALETTES)("palette $name is readable", ({ cloth, ink }) => {
  const [light, dark] = [luminance(cloth), luminance(ink)].sort((a, b) => b - a) as [number, number];
  expect((light + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5);
});

/**
 * STABILITY.md promises that every book keeps its binding in 1.x. If this fails,
 * the change gives existing books new bindings: that needs a major version, not new values here.
 * Type sizes are left out on purpose: those may be refined.
 */
describe("bindings stay the same across 1.x", () => {
  const cases = [
    [
      { title: "Niebla", authors: ["Miguel de Unamuno"], surname: "Unamuno", language: "es", pages: 220 },
      { palette: "slate", face: "barlow", spine: "label", cover: "art-below", width: 31, height: 253, upward: true, art: "ac8f2be6e09e7060" },
    ],
    [
      { title: "Walden; or, Life in the Woods", authors: ["Henry David Thoreau"], surname: "Thoreau", language: "en", pages: 380 },
      { palette: "cream", face: "bodoni", spine: "label", cover: "art-above", width: 40, height: 261, upward: false, art: "9cd8163b9479ab16" },
    ],
    [
      { title: "La Regenta", authors: ["Leopoldo Alas «Clarín»"], surname: "Clarín", language: "es", pages: 900 },
      { palette: "oxblood", face: "bodoni", spine: "plain", cover: "art-above", width: 68, height: 265, upward: true, art: "bdbcabf8dec814c7" },
    ],
    [
      { title: "戦争と平和", authors: ["Lev Tolstoy"], surname: "Tolstoy", language: "ja", pages: 1400 },
      { palette: "slate", face: "barlow", spine: "bands", cover: "art-above", width: 68, height: 219, upward: false, art: "3388633a3e8d014f" },
    ],
  ] as const;

  it.each(cases)("$title", (input, expected) => {
    const d = designBook({ ...input, authors: [...input.authors] });
    expect({
      palette: d.palette.name,
      face: d.face,
      spine: d.spine,
      cover: d.cover,
      width: d.width,
      height: d.height,
      upward: d.upward,
      art: createHash("sha256").update(JSON.stringify(d.art)).digest("hex").slice(0, 16),
    }).toEqual(expected);
  });
});
